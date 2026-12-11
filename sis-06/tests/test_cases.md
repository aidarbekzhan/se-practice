# SIS 06 - Test cases (written BEFORE building)

Contract: input {"item_type": str, "days_late": int}; output {"status":"ok","fee":int,"currency":"KZT"} or {"status":"error","code":str}.

| ID | Type | Input | Expected |
|----|------|-------|----------|
| T1 | normal | book, 5 | ok, fee 200 |
| T2 | normal | laptop, 3 | ok, fee 1000 |
| T3 | boundary (grace) | book, 1 | ok, fee 0 |
| T4 | boundary (cap) | projector, 30 | ok, fee 6000 |
| T5 | invalid | scooter, 2 | error invalid_item_type |
| T6 | invalid | book, -1 | error invalid_days |
| T7 | repeated | laptop, 4 called twice | ok, fee 1500 both times, identical |
| T8 | error/failure | book, days_late missing | error missing_input |
