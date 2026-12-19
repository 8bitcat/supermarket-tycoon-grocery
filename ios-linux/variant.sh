# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Supermarket Tycoon har bara en variant.
#   . ios-linux/variant.sh [grocery]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-grocery}
case "$VARIANT" in
  grocery) APPNAMN=SupermarketTycoon; BUNDLE=io.eightbitcat.supermarkettycoongrocery; APPID=6849538850; NAMN="Supermarket Tycoon"; SCHEMA=grocery ;;
  *) echo "okänd variant «$VARIANT» (grocery)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
