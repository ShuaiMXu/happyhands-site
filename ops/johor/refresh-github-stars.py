#!/usr/bin/env python3
"""Write the last good public GitHub count atomically; never replace it on error."""
import json
import os
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

REPOSITORY = 'https://github.com/ShuaiMXu/happyhands'
API = 'https://api.github.com/repos/ShuaiMXu/happyhands'


def refresh(destination, fetch=urlopen):
    request = Request(API, headers={'User-Agent': 'HappyHands-Johor', 'Accept': 'application/vnd.github+json'})
    with fetch(request, timeout=8) as response:
        raw = response.read(65537)
    if len(raw) > 65536:
        raise ValueError('Unexpectedly large GitHub response')
    data = json.loads(raw)
    count = data.get('stargazers_count')
    if type(count) is not int or not 0 <= count <= (1 << 53) - 1:
        raise ValueError('GitHub returned an invalid star count')
    payload = {'repository': REPOSITORY, 'count': count,
               'checkedAt': datetime.now(timezone.utc).isoformat(timespec='seconds'), 'stale': False}
    destination = Path(destination)
    fd, name = tempfile.mkstemp(dir=destination.parent, prefix='.github-stars-')
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as output:
            json.dump(payload, output)
            output.write('\n')
            output.flush()
            os.fsync(output.fileno())
            os.fchmod(output.fileno(), 0o644)
        os.replace(name, destination)
    finally:
        Path(name).unlink(missing_ok=True)
    return payload


if __name__ == '__main__':
    print(json.dumps(refresh(sys.argv[1])))
