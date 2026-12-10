import importlib.util
import io
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location('refresh', Path(__file__).with_name('refresh-github-stars.py'))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class RefreshTests(unittest.TestCase):
    def test_valid_response_and_failure_keep_last_good_atomically(self):
        with tempfile.TemporaryDirectory() as path:
            cache = Path(path) / 'stars.json'
            for count in (540, 539, 0):
                result = module.refresh(cache, lambda *_a, **_kw: io.BytesIO(json.dumps({'stargazers_count': count}).encode()))
                self.assertEqual(result['count'], count)
                self.assertEqual(json.loads(cache.read_text()), result)
            last = cache.read_bytes()
            for bad in (b'{"stargazers_count":true}', b'{"stargazers_count":-1}', b'not json'):
                with self.assertRaises(ValueError):
                    module.refresh(cache, lambda *_a, **_kw: io.BytesIO(bad))
                self.assertEqual(cache.read_bytes(), last)
                self.assertEqual(list(Path(path).iterdir()), [cache])
