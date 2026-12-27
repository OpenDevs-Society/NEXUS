# FAQ — Często zadawane pytania

> **Język / Language:** Polski · [English](../FAQ.md) · [Türkçe](FAQ.tr.md) · [README (Polski)](README.pl.md)

## Czy NEXUS naprawdę jest darmowy?

Tak. Aplikacje i lokalne sterowanie urządzeniami są darmowe. Obsługiwane konektory bezpośrednie nie wymagają huba ani chmury producenta;
integracje wymagające mostka (bridged integrations) mają własne wymagania.

## Czy działa bez konta?

Nie. Obecna aplikacja wymaga zalogowania (`src/app/auth.js` wymusza to poza trybem podglądu). Konto służy do
synchronizacji w chmurze oraz funkcji Rodziny (Family). Polecenia dla obsługiwanych urządzeń nadal przechodzą bezpośrednio przez Twoją sieć LAN; wymóg posiadania konta nie
kieruje tych poleceń przez chmurę producenta.

## Które urządzenia działają?

Zobacz [COMPATIBILITY.md](../COMPATIBILITY.md) oraz [CONNECTORS.md](../CONNECTORS.md). Konektory są napisane na podstawie publicznej dokumentacji
protokołów i objęte testami automatycznymi, ale większość z nich **nie została jeszcze zweryfikowana na prawdziwym sprzęcie**
([HARDWARE-VERIFICATION.md](../HARDWARE-VERIFICATION.md)). Jeśli Twoje urządzenie działa lub nie działa, utwórz zgłoszenie urządzenia (device report).

## Moje urządzenie nie zostało znalezione.

1. Telefon/komputer i urządzenie muszą znajdować się w tej samej sieci Wi-Fi (sieci gościnne i VPN-y często blokują wykrywanie).
2. Wpisz adres IP urządzenia ręcznie na ekranie parowania.
3. Niektóre marki (Tuya, Tapo, Kasa, Zigbee2MQTT i inne) działają wyłącznie w aplikacji desktopowej.

## Gdzie przechowywane są hasła i klucze moich urządzeń?

Wyłącznie na urządzeniu, na którym zostały wprowadzone. Nigdy nie są synchronizowane z chmurą ani dołączane do kopii zapasowych. W aplikacji
desktopowej są szyfrowane za pomocą pęku kluczy systemu operacyjnego, na Androidzie za pomocą Android Keystore; w przeglądarce są przechowywane w postaci niezaszyfrowanej w pamięci lokalnej (local storage).

## Czy jakiekolwiek dane są gdzieś wysyłane?

Logowanie korzysta z naszego projektu Supabase na potrzeby konta, synchronizacji w chmurze oraz funkcji Rodziny (Family). Raporty błędów są wyłączone, chyba że
włączysz je w Ustawieniach. Polityka prywatności na stronie wymienia każdą usługę, która otrzymuje dane.

## Czy mogę korzystać z aplikacji poza domem?

Tak, z własnym VPN-em, takim jak WireGuard lub Tailscale: zobacz [REMOTE-ACCESS.md](../REMOTE-ACCESS.md).

## Jak zweryfikować pobrany plik?

Zobacz [VERIFY-DOWNLOAD.md](../VERIFY-DOWNLOAD.md).

## iPhone?

Nie ma wersji w App Store. Użyj aplikacji webowej (Dodaj do ekranu głównego / Add to Home Screen) lub zainstaluj przez sideloading za pomocą AltStore: [IOS-BUILD.md](../IOS-BUILD.md).
