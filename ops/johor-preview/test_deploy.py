import io
import json
from pathlib import Path
import tarfile
import tempfile
import unittest
import zipfile

from deploy import activate, activate_checked, current, extract


class ReleaseTest(unittest.TestCase):
    def bundle(self, root, rev, extra=None):
        data = io.BytesIO()
        files = {
            "dist/release.json": json.dumps({"revision": rev, "dirty": False}).encode(),
            "dist/apps/portal/index.html": b"<h1>Preview</h1>",
            "dist/assets/entry.js": b"void 0;",
        }
        if extra:
            files[extra] = b"bad"
        with tarfile.open(fileobj=data, mode="w:gz") as bundle:
            for name, content in files.items():
                item = tarfile.TarInfo(name)
                item.size = len(content)
                bundle.addfile(item, io.BytesIO(content))
        archive = root / "artifact.zip"
        with zipfile.ZipFile(archive, "w") as z:
            z.writestr("preview-dist.tar.gz", data.getvalue())
        return archive

    def test_stage_activate_and_rollback(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for rev in ("a"*40, "b"*40):
                target = root / "releases" / rev
                extract(self.bundle(root, rev), target)
                activate(root, rev)
                self.assertEqual(current(root), rev)
            activate(root, "a"*40)
            self.assertEqual(current(root), "a"*40)
            self.assertTrue((root/"current/apps/portal/index.html").is_file())
            with self.assertRaises(FileNotFoundError):
                activate(root, "c"*40)
            self.assertEqual(current(root), "a"*40)

    def test_http_failure_restores_prior_release_and_pauses(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for rev in ("a"*40, "b"*40):
                extract(self.bundle(root, rev), root/"releases"/rev)
            activate(root, "a"*40)

            def failing_probe(rev):
                self.assertEqual(current(root), rev)
                raise ValueError("health check failed")

            with self.assertRaisesRegex(ValueError, "health check failed"):
                activate_checked(root, "b"*40, failing_probe)
            self.assertEqual(current(root), "a"*40)
            self.assertTrue((root/".paused").exists())

    def test_reject_traversal_and_local_mirror(self):
        for path in ("dist/../../escape", "dist/skillry-full/private.json", "dist/.env.local"):
            with self.subTest(path=path), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                with self.assertRaises(ValueError):
                    extract(self.bundle(root, "a"*40, path), root/"extract")
                self.assertFalse((root/"escape").exists())


if __name__ == "__main__":
    unittest.main()
