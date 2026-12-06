# Low-Code Build Export Notes (Google Sheets + Google Form)

- **Spreadsheet:** `Smart Campus Availability Checker (Week 12)`
- **Plan:** Google Workspace / Google Docs & Sheets Personal Free plan
- **Locale:** United States (English function names)
- **Sharing:** Restricted (`Доступ ограничен` — owner only)
- **Exported CSVs in `lowcode/`:**
  - `Smart_Campus_Availability_Checker_Week_12_-_Bookings.csv` (`Bookings` tab)
  - `Smart_Campus_Availability_Checker_Week_12_-_Checker.csv` (`Checker` tab; CSV exports evaluated values rather than raw formulas, so the exact formulas are recorded below)

## `Bookings` Tab (`A1:D3`)

| Row | A (`ID`) | B (`Room`) | C (`Start`) | D (`End`) |
| --- | --- | --- | --- | --- |
| 1 | `ID` | `Room` | `Start` | `End` |
| 2 | `B1` | `Room A-101` | `10:00` | `11:00` |
| 3 | `B2` | `Room A-101` | `14:00` | `15:00` |

## `Checker` Tab (`A1:B16`)

- `B3` (`start`): `11:30`
- `B4` (`durationMinutes`): `60`
- `B5` (`roomBlocked`): `no` (Data validation dropdown: `no`, `yes`)
- `B6` (`now`): `09:00`
- `B8` (`startMinutes`):
  `=IF(B3="", -1, IF(ISNUMBER(B3), IF(AND(B3>=0, B3<1), ROUND(B3*1440, 0), -1), IFERROR(ROUND(TIMEVALUE(TRIM(B3))*1440, 0), -1)))`
- `B9` (`nowMinutes`):
  `=IF(B6="", -1, IF(ISNUMBER(B6), IF(AND(B6>=0, B6<1), ROUND(B6*1440, 0), -1), IFERROR(ROUND(TIMEVALUE(TRIM(B6))*1440, 0), -1)))`
- `B10` (`durationValid`):
  `=AND(ISNUMBER(B4), B4>0, B4=INT(B4))`
- `B11` (`endMinutes`):
  `=IF(AND(B8>=0, B10), B8+B4, -1)`
- `B12` (`overlapCount`):
  `=IF(OR(B8<0, B11<0), 0, SUMPRODUCT((Bookings!C2:C3*1440 < B11) * (Bookings!D2:D3*1440 > B8)))`
- `B14` (`reasonCode`):
  `=IFS(OR(B8<0, B9<0, NOT(B10), B11>1440), "invalid_time", B8<=B9, "past_time", B4>120, "too_long", LOWER(TRIM(B5))="yes", "room_blocked", B12>0, "overlap", TRUE, "available")`
- `B15` (`isAvailable`):
  `=B14="available"`
- `B16` (`message`):
  `=IFS(B14="invalid_time", "Enter a valid start time (HH:MM) and a whole duration from 1 to 120 minutes ending by 24:00.", B14="past_time", "Choose a start time later than now ("&TEXT(B9/1440,"hh:mm")&").", B14="too_long", "A booking can last at most 120 minutes.", B14="room_blocked", "Room A-101 is blocked.", B14="overlap", "Overlaps an existing booking in Room A-101.", B14="available", "Room A-101 is available "&TEXT(B8/1440,"hh:mm")&"-"&TEXT(B11/1440,"hh:mm")&".")`

## Linked Google Form (`Form Responses 1`)

- Four fields: `start (HH:MM)` (Short answer), `durationMinutes` (Short answer), `roomBlocked` (`no` / `yes` Multiple choice), `now (HH:MM)` (Short answer).
- Submissions append rows to `Form Responses 1` without touching the `Bookings` tab.
- Google Forms cannot display live computed `isAvailable`, `reasonCode`, or `message` on the form UI itself without writing custom Apps Script.
