# Fastest Bulk IBAN Checksum Validator in Node

Entry for the make.fun bounty "Fastest Bulk IBAN Checksum Validator in Node":
validate one candidate IBAN per line via ISO 13616 mod-97 in pure Node
standard library, least CPU wins.

`main.ts` makes a single pass over the input bytes: spaces are skipped and
a-z upper-cased as they come, the first four characters (country code + check
digits) are kept aside, and the rest of the line is folded into a running
value reduced mod 97. Moving the first four characters to the end multiplies
the rest by 10^6, and 10^6 mod 97 = 27, so the checksum test is
`(rest * 27 + firstFour) % 97 === 1` — no rearrangement, no BigInt, no regex.
Answers are written as raw bytes into a preallocated buffer.

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/musefireflyy/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/musefireflyy/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
