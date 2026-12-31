# Roadmap topics (retired /roadmap page)
These are the nineteen topic lines that were published on `/roadmap`, kept here
because the page has been retired. They are recorded exactly as they appeared,
with their phase names and day ranges, so nothing is lost while the real
curriculum is decided.
They are **not** a description of the 60 days that currently exist. The live
program is cut into six sectors of ten days, and the day titles and objectives
live in `src/data/missionCatalog.ts`. Days 41-60 are Forensics & Advanced
Threats and Elite Operations & Capstone there, not Binary Pwn & Zero-Days, and
none of the written days teach shellcode assembly, ROP chains or kernel
isolation. Do not republish these lines without checking them against the days
they would sit next to.
## Phase 1 - Recon & Network Core (Days 1-20), track RECON
- L3/L4 mapping
- Raw socket programming
- HTTP protocol telemetry
- DNS zone leaks
- Shodan / Censys data mining
- Wireshark PCAP stream reconstruction
## Phase 2 - Web & Application Breaching (Days 21-40), track APPSEC
- Advanced OWASP Top 10 logic
- Time-Based Blind SQLi
- SSRF authority bypass
- Cryptographic JWT manipulation
- IDOR tampering
- Custom Python / Bash fuzzers
## Phase 3 - Binary Pwn & Zero-Days (Days 41-60), track BINARY_PWN
- Low-level memory architecture
- x86/x64 CPU register control (EIP/RIP hijacking)
- Stack / Heap Buffer Overflows
- Shellcode assembly crafting
- ROP chains engineering
- ASLR / DEP mitigation bypasses
- Kernel isolation
