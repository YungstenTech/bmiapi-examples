"""One bmiapi title search with the Python standard library.

Run: BMIAPI_KEY=bmi_YOUR_KEY python3 python/search.py "STAND BY ME"
"""

import json
import os
import sys
import time
import urllib.error
import urllib.request

BASE_URL = "https://bmiapi.com/api/v1/"


def call(url, key, body=None):
    """Return (status, headers, body text). HTTP errors come back the same way."""
    headers = {"Authorization": f"Bearer {key}"}
    data = None
    if body is not None:
        headers["Content-Type"] = "application/json"
        data = json.dumps(body).encode()
    request = urllib.request.Request(url, data=data, headers=headers)
    try:
        with urllib.request.urlopen(request) as response:
            return response.status, response.headers, response.read().decode()
    except urllib.error.HTTPError as error:
        with error:
            return error.code, error.headers, error.read().decode()


def retry_after(headers, fallback):
    """Seconds from the Retry-After header, or the fallback."""
    try:
        seconds = float(headers.get("Retry-After", ""))
    except ValueError:
        return fallback
    return seconds if seconds > 0 else fallback


def print_json(value):
    print(json.dumps(value, indent=2))


def main():
    key = os.environ.get("BMIAPI_KEY")
    if not key:
        sys.exit("Set BMIAPI_KEY to your bmiapi key.")
    title = sys.argv[1] if len(sys.argv) > 1 else "STAND BY ME"

    status, headers, text = call(BASE_URL + "title-search", key, {"title": title})

    # 200: the answer, saved or live.
    if status == 200:
        return print_json(json.loads(text))
    if status != 202:
        sys.exit(f"HTTP {status}: {text}")

    # 202: the lookup is queued. Wait for Retry-After, then poll the job.
    accepted = json.loads(text)
    delay = retry_after(headers, accepted["retryAfterSeconds"])
    while True:
        time.sleep(delay)
        status, headers, text = call(accepted["pollUrl"], key)
        if status == 429:
            delay = retry_after(headers, 5)
            continue
        if status != 200:
            sys.exit(f"HTTP {status}: {text}")
        job = json.loads(text)
        if job["status"] == "completed":
            return print_json(job["response"])
        if job["status"] == "failed":
            sys.exit(f"Lookup failed: {job['errorCode']}")
        delay = retry_after(headers, job.get("retryAfterSeconds", 3))


if __name__ == "__main__":
    main()
