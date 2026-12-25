# Test execution report: Cycle 2 (re-test and full regression)

| Build | Run at (UTC) | Browser | Executed | Passed | Failed | Pass rate |
|---|---|---|---|---|---|---|
| v1.1 | 2026-12-25 10:45 | Chromium | 31 | 31 | 0 | 100% |

| Test case | Requirement | Title | Layer | Result |
|---|---|---|---|---|
| TC-01 | REQ-01 | Ceiling and floor are correct for every stock | API | Pass |
| TC-02 | REQ-02 | Price at the floor is accepted | API | Pass |
| TC-03 | REQ-02 | Price at the ceiling is accepted | API | Pass |
| TC-04 | REQ-02 | Price one tick below the floor is rejected | API | Pass |
| TC-05 | REQ-02 | Price one tick above the ceiling is rejected | API | Pass |
| TC-06 | REQ-03 | Valid ticks are accepted in all three price ranges | API | Pass |
| TC-07 | REQ-03 | Wrong tick inside one price range is rejected | API | Pass |
| TC-08 | REQ-03 | Tick follows the order price when it crosses 10 000 | API | Pass |
| TC-09 | REQ-03 | Tick follows the order price when it crosses 50 000 | API | Pass |
| TC-10 | REQ-04 | Valid quantities are accepted at each boundary | API | Pass |
| TC-11 | REQ-04 | Invalid quantities are rejected | API | Pass |
| TC-12 | REQ-05 | Buy order reserves money | API | Pass |
| TC-13 | REQ-05 | Buy order can use exactly all buying power | API | Pass |
| TC-14 | REQ-05 | Buy order above buying power is rejected | API | Pass |
| TC-15 | REQ-06 | All owned shares can be sold | API | Pass |
| TC-16 | REQ-06 | Selling more shares than owned is rejected | API | Pass |
| TC-17 | REQ-06 | The same shares cannot be sold twice | API | Pass |
| TC-18 | REQ-07 | Cancelling a buy order releases the money | API | Pass |
| TC-19 | REQ-07 | Cancelling a sell order releases the shares | API | Pass |
| TC-20 | REQ-07 | Cancelling twice does not release money twice | API | Pass |
| TC-21 | REQ-07 | Cancelling an unknown order is rejected | API | Pass |
| TC-22 | REQ-08 | Bad request bodies are rejected | API | Pass |
| TC-23 | REQ-08 | A rejected order changes nothing | API | Pass |
| TC-24 | REQ-09 | Customer places a buy order | UI | Pass |
| TC-25 | REQ-09 | Order value updates while typing | UI | Pass |
| TC-26 | REQ-09 | Rejected order shows the reason and keeps the input | UI | Pass |
| TC-27 | REQ-09 | Old error disappears after a successful order | UI | Pass |
| TC-28 | REQ-07 | Customer cancels an order from the list | UI | Pass |
| TC-29 | REQ-09 | Double-click creates one order | UI | Pass |
| TC-30 | REQ-09 | Order can be placed by keyboard only | UI | Pass |
| TC-31 | REQ-09 | Page fits a 360 px wide phone | UI | Pass |
