# Requirements

The app lets one customer place limit orders (LO) for four fictional stocks. The trading rules come from the
[HOSE trading regulations published by FPTS](https://fpts.com.vn/customer-service/securities-trading/stock-trading-guide/trading-regulations/hose-trading-regulations/),
read on 2026-12-25.

| ID | Requirement | Source |
|---|---|---|
| REQ-01 | Ceiling and floor are the reference price plus and minus 7%. The ceiling is rounded down and the floor is rounded up to a valid tick. | 7%: HOSE. Rounding: assumption Q1 |
| REQ-02 | A price is valid from floor to ceiling, both included. | HOSE |
| REQ-03 | The tick depends on the order price: 10 VND below 10,000; 50 VND from 10,000 to 49,950; 100 VND from 50,000. | HOSE |
| REQ-04 | Quantity is 1 to 99 (odd lot) or a multiple of 100 up to 500,000 (board lot). | HOSE |
| REQ-05 | A buy order needs enough buying power, and reserves quantity x price when placed. | Demo rule |
| REQ-06 | A sell order needs enough shares, and reserves them when placed. | Demo rule |
| REQ-07 | A pending order can be cancelled once. Cancelling releases the reserved money or shares. | Demo rule |
| REQ-08 | An invalid request gets a 4xx status and a clear message, and changes nothing. | Demo rule |
| REQ-09 | The form shows the order value, the result of each order and any error. It works by keyboard and on a 360 px wide phone. | Demo rule |

## Questions for the Business Analyst

| ID | Question | Assumption used for testing |
|---|---|---|
| Q1 | The source gives the 7% formula but not the rounding. Which way do ceiling and floor round? | Towards the reference price, so the band never exceeds 7%. |
| Q2 | At exactly 10,000 VND, is the tick 10 or 50? The source lists both. | It makes no difference: 10,000 is a multiple of both. |
| Q3 | Are fees and tax part of the buying power check? | No. |

## Out of scope

Login, order matching, trading sessions (ATO, ATC, lunch break), other order types, margin, fees, performance and
security testing.
