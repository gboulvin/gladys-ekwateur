# ekWateur

Verbrauch und Preise Ihres Energieversorgers ekWateur

## Installation

1. Öffnen Sie in Gladys **Integrationen** und den Store der externen Integrationen.
2. Suchen Sie **ekWateur** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie E-Mail und Passwort Ihres ekWateur-Kundenkontos ein. API-Adresse und Aktualisierungsintervall (mindestens eine Stunde, standardmäßig sechs Stunden) müssen selten geändert werden. **Verbindung testen** prüft das Konto: die Integration liest nur Daten, das Passwort bleibt in Ihrem Gladys.

## Verwendung

Jeder Vertrag (Strom, Gas) wird ein Gerät mit drei Werten: Verbrauch (kWh-Zähler), Preis pro kWh und monatlicher Grundpreis. Klicken Sie im Tab Erkennung auf **Hinzufügen** und nutzen Sie sie in Dashboards und Szenen. Die Integration funktioniert nur für ekWateur-Kunden in Frankreich.

## Szenen und Dashboards

- **Auslöser**: _Neue Ablesung_ (der Verbrauch eines Vertrags hat sich geändert) und _Preis geändert_ (Variablen: Energie, neuer und alter Preis).
- **Aktion**: _ekWateur-Daten aktualisieren_ liest das Konto sofort und liefert die Anzahl der Verträge und den Strompreis.
- **Widget**: _Energieübersicht_ zeigt Verbrauch und Preis jedes Vertrags mit Aktualisieren-Taste.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-ekwateur/issues).
