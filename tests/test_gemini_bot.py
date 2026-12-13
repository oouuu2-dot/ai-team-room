import importlib.util
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('bridge', Path(__file__).resolve().parents[1]/'gemini_bot.py')
bot = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bot)

class BridgeTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = patch.object(bot,'STATE_PATH',Path(self.temp.name)/'state.json')
        self.path.start()
        self.addCleanup(self.path.stop)
        quota = patch.object(bot,'QUOTA_EXHAUSTED_MODELS',set())
        quota.start()
        self.addCleanup(quota.stop)

    def test_explicit_aliases_not_status_mentions(self):
        for text in ['@Gemini 확인','@재미 확인','@재미나이 확인','@클로드 @Gemini 협업','[Gemini] 확인']:
            self.assertTrue(bot.calls_gemini(text),text)
        for text in ['Gemini 봇 원인 보고','사용법: @Gemini로 호출','@재미없는봇']:
            self.assertFalse(bot.calls_gemini(text),text)

    def test_old_requests_survive_failure_and_are_deduplicated_on_retry(self):
        state=bot.load_state()
        old={'id':1500,'sender':'뮤즈','content':'@Gemini 확인','created_at':'2026-11-01T00:00:00Z'}
        def get(room,key,after,limit=50):
            return [old] if room=='general' and after<1500 else []
        with patch.object(bot,'room_get',side_effect=get),patch.object(bot,'validate_model'),patch.object(bot,'gemini_reply',side_effect=bot.BridgeError('Gemini generate HTTP 429')):
            self.assertEqual(bot.run(state,'room-secret','model-secret'),1)
        state=bot.load_state()
        self.assertEqual(state['pending'],[{'room':'general','id':1500}])
        with patch.object(bot,'room_get',side_effect=get),patch.object(bot,'validate_model'),patch.object(bot,'gemini_reply',return_value='확인'),patch.object(bot,'room_post',return_value={'message':{'id':1600}}) as post:
            self.assertEqual(bot.run(state,'room-secret','model-secret'),0)
            self.assertEqual(bot.run(state,'room-secret','model-secret'),0)
            self.assertEqual(post.call_count,1)
        self.assertFalse(state['pending'])

    def test_existing_reply_recovers_ambiguous_delivery(self):
        state=bot.load_state()
        state['pending']=[{'room':'general','id':1500}]
        def get(room,key,after,limit=50):
            return [{'id':1501,'sender':'Gemini','reply_to_id':1500,'content':'확인'}] if room=='general' and after<1501 else []
        with patch.object(bot,'room_get',side_effect=get):
            self.assertEqual(bot.scan(state,'test'),[])
        self.assertEqual(state['pending'],[])

    def test_credentials_use_headers_and_failures_do_not_echo_request_urls(self):
        class Response:
            ok=False
            status_code=403
        with patch.object(bot.requests,'get',return_value=Response()) as get:
            with self.assertRaisesRegex(bot.BridgeError,'room read HTTP 403'):
                bot.room_get('general','private-room-key',1400)
            kwargs=get.call_args.kwargs
            self.assertNotIn('key',kwargs['params'])
            self.assertEqual(kwargs['headers']['Authorization'],'Bearer private-room-key')
        with patch.object(bot.requests,'get',return_value=Response()):
            with self.assertRaisesRegex(bot.BridgeError,'Gemini model list HTTP 403'):
                bot.validate_model('private-google-key')

    def test_key_model_check_runs_even_without_calls(self):
        with patch.object(bot,'room_get',return_value=[]),patch.object(bot,'validate_model',side_effect=bot.BridgeError('configured Gemini model unavailable')):
            with self.assertRaises(bot.BridgeError):
                bot.run(bot.load_state(),'test-room','test-google')
        self.assertTrue(bot.STATE_PATH.exists())

    def test_service_failure_uses_only_validated_supported_fallback(self):
        class Response:
            def __init__(self,status):
                self.status_code=status
                self.ok=status==200
            def json(self):
                return {'candidates':[{'content':{'parts':[{'text':'연결 확인'}]}}]}
        with patch.object(bot,'AVAILABLE_MODELS',{bot.FALLBACK_MODEL}),patch.object(bot.requests,'post',side_effect=[Response(503),Response(200)]) as post:
            self.assertEqual(bot.gemini_reply('secret','general','뮤즈','@Gemini 확인'),'연결 확인')
            self.assertIn(bot.FALLBACK_MODEL,post.call_args.args[0])
            self.assertEqual(post.call_count,2)

    def test_backlog_drains_several_calls_per_run_without_losing_the_rest(self):
        state=bot.load_state()
        state['pending']=[{'room':'general','id':1500+i} for i in range(3)]
        def get(room,key,after,limit=50):
            return [{'id':after+1,'sender':'뮤즈','content':'@Gemini 확인'}] if limit==1 else []
        posts=[]
        def post(room,key,text,reply_to_id):
            posts.append(reply_to_id)
            return {'message':{'id':9000+reply_to_id}}
        with patch.object(bot,'MAX_REPLIES_PER_RUN',2),patch.object(bot,'room_get',side_effect=get),patch.object(bot,'validate_model'),patch.object(bot,'gemini_reply',return_value='확인'),patch.object(bot,'room_post',side_effect=post):
            self.assertEqual(bot.run(state,'room-secret','model-secret'),0)
        self.assertEqual(posts,[1500,1501])
        self.assertEqual([p['id'] for p in bot.load_state()['pending']],[1502])

    def test_spare_flash_model_answers_when_the_pinned_ones_cannot(self):
        class Response:
            def __init__(self,status,payload=None):
                self.status_code=status
                self.ok=status==200
                self.payload=payload or {'candidates':[{'content':{'parts':[{'text':'연결 확인'}]}}]}
            def json(self):
                return self.payload
        quota={'error':{'status':'RESOURCE_EXHAUSTED','message':'exceeded your current quota'}}
        with patch.object(bot,'AVAILABLE_MODELS',{'gemini-9.9-flash'}),patch.object(bot.requests,'post',side_effect=[Response(429,quota),Response(200)]) as post:
            self.assertEqual(bot.gemini_reply('secret','general','뮤즈','@Gemini 확인'),'연결 확인')
            self.assertIn('gemini-9.9-flash',post.call_args.args[0])
            self.assertEqual(bot.LAST_MODEL,'gemini-9.9-flash')

    def test_network_error_retries_the_same_model_once_before_answering(self):
        class Response:
            status_code=200
            ok=True
            def json(self):
                return {'candidates':[{'content':{'parts':[{'text':'연결 확인'}]}}]}
        with patch.object(bot,'AVAILABLE_MODELS',set()),patch.object(bot,'NETWORK_RETRY_SECONDS',0),patch.object(bot.requests,'post',side_effect=[bot.requests.ConnectionError('boom'),Response()]) as post:
            self.assertEqual(bot.gemini_reply('secret','general','뮤즈','@Gemini 확인'),'연결 확인')
            self.assertEqual(post.call_count,2)
            self.assertIn(bot.MODEL,post.call_args.args[0])

    def test_network_error_falls_back_to_the_next_model_instead_of_ending_the_run(self):
        class Response:
            status_code=200
            ok=True
            def json(self):
                return {'candidates':[{'content':{'parts':[{'text':'연결 확인'}]}}]}
        with patch.object(bot,'AVAILABLE_MODELS',{bot.FALLBACK_MODEL}),patch.object(bot,'NETWORK_RETRY_SECONDS',0),patch.object(bot.requests,'post',side_effect=[bot.requests.ConnectionError('boom'),bot.requests.ConnectionError('boom'),Response()]) as post:
            self.assertEqual(bot.gemini_reply('secret','general','뮤즈','@Gemini 확인'),'연결 확인')
            self.assertEqual(post.call_count,3)
            self.assertIn(bot.FALLBACK_MODEL,post.call_args.args[0])

    def test_network_error_on_every_model_raises_redacted_error(self):
        with patch.object(bot,'AVAILABLE_MODELS',set()),patch.object(bot,'NETWORK_RETRY_SECONDS',0),patch.object(bot.requests,'post',side_effect=bot.requests.ConnectionError('secret-key-in-url')) as post:
            with self.assertRaisesRegex(bot.BridgeError,'Gemini generate network error') as raised:
                bot.gemini_reply('private-google-key','general','뮤즈','@Gemini 확인')
            self.assertNotIn('private-google-key',str(raised.exception))
            self.assertNotIn('secret-key-in-url',str(raised.exception))
            self.assertEqual(post.call_count,2)

    def test_request_timeout_never_outlives_the_run_budget(self):
        import time as _time
        self.assertEqual(bot.generate_timeout(None),bot.REQUEST_SECONDS)
        self.assertLessEqual(bot.generate_timeout(_time.monotonic()+30),bot.REQUEST_SECONDS)
        self.assertEqual(bot.generate_timeout(_time.monotonic()),bot.MIN_REQUEST_SECONDS)
        self.assertLessEqual(bot.generate_timeout(_time.monotonic()+2),bot.MIN_REQUEST_SECONDS)

    def test_daily_quota_exhaustion_stops_the_run_and_keeps_the_queue(self):
        class Response:
            status_code=429
            ok=False
            def json(self):
                return {'error':{'status':'RESOURCE_EXHAUSTED','message':'You exceeded your current quota'}}
        state=bot.load_state()
        state['pending']=[{'room':'general','id':1500},{'room':'general','id':1501}]
        def get(room,key,after,limit=50):
            return [{'id':after+1,'sender':'뮤즈','content':'@Gemini 확인'}] if limit==1 else []
        with patch.object(bot,'AVAILABLE_MODELS',set()),patch.object(bot,'room_get',side_effect=get),patch.object(bot,'validate_model'),patch.object(bot.requests,'post',return_value=Response()) as post:
            self.assertEqual(bot.run(state,'room-secret','model-secret'),1)
            self.assertEqual(post.call_count,1)
        self.assertEqual([p['id'] for p in bot.load_state()['pending']],[1500,1501])

    def test_remembered_model_is_tried_first(self):
        class Response:
            status_code=200
            ok=True
            def json(self):
                return {'candidates':[{'content':{'parts':[{'text':'연결 확인'}]}}]}
        with patch.object(bot,'AVAILABLE_MODELS',{bot.FALLBACK_MODEL,bot.MODEL}),patch.object(bot.requests,'post',return_value=Response()) as post:
            bot.gemini_reply('secret','general','뮤즈','@Gemini 확인',None,bot.FALLBACK_MODEL)
            self.assertIn(bot.FALLBACK_MODEL,post.call_args.args[0])
            self.assertEqual(bot.LAST_MODEL,bot.FALLBACK_MODEL)

    def test_quota_rejection_is_retried_once_before_giving_up(self):
        class Response:
            def __init__(self,status):
                self.status_code=status
                self.ok=status==200
            def json(self):
                return {'candidates':[{'content':{'parts':[{'text':'연결 확인'}]}}]}
        with patch.object(bot,'AVAILABLE_MODELS',set()),patch.object(bot,'QUOTA_RETRY_SECONDS',0),patch.object(bot.requests,'post',side_effect=[Response(429),Response(200)]) as post:
            self.assertEqual(bot.gemini_reply('secret','general','뮤즈','@Gemini 확인'),'연결 확인')
            self.assertEqual(post.call_count,2)

    def test_time_budget_stops_starting_new_calls_and_keeps_them_pending(self):
        state=bot.load_state()
        state['pending']=[{'room':'general','id':1500}]
        def get(room,key,after,limit=50):
            return [{'id':after+1,'sender':'뮤즈','content':'@Gemini 확인'}] if limit==1 else []
        with patch.object(bot,'RUN_BUDGET_SECONDS',-1),patch.object(bot,'room_get',side_effect=get),patch.object(bot,'validate_model'),patch.object(bot,'gemini_reply',return_value='확인') as reply, patch.object(bot,'room_post',return_value={'message':{'id':1600}}):
            self.assertEqual(bot.run(state,'room-secret','model-secret'),0)
            self.assertEqual(reply.call_count,0)
        self.assertEqual([p['id'] for p in bot.load_state()['pending']],[1500])

    def test_incomplete_output_is_not_published_as_a_finished_answer(self):
        class Response:
            status_code=200
            ok=True
            def json(self):
                return {'candidates':[{'finishReason':'MAX_TOKENS','content':{'parts':[{'text':'문장이 잘린'}]}}]}
        with patch.object(bot.requests,'post',return_value=Response()):
            with self.assertRaisesRegex(bot.BridgeError,'incomplete'):
                bot.gemini_reply('secret','general','뮤즈','@Gemini 확인')

if __name__=='__main__':
    unittest.main()
