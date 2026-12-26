export default defineI18nConfig(() => ({
  legacy: false,
  locale: 'en',
  messages: {
    en: {
      global: {
        imprint: 'Imprint',
        privacyPolicy: 'Privacy',
        seoTitle: 'Domain Checker',
        seoDescription:
          'This Domain checker is an open source project where you can check if a domain is already in use or available to buy.',
      },
      header: {
        title: 'JPP\'s Domain Checker',
        subTitle:
          'Check if your desired domain is available in seconds without ads.',
      },
      search: {
        title: 'Domain Results',
        progress: '{checked} of {total} checked',
        done: 'Done: {total} checked, {available} likely available, {taken} taken, {failed} failed.',
        dnsDisclaimer:
          'Results are a DNS heuristic (NS/SOA via DNS-over-HTTPS), not a registry/RDAP guarantee. Always confirm with your registrar before purchasing.',
        form: {
          inputLabel: 'Domain Name',
          inputPlaceholder: 'e.g. example.com',
          submitButtonAriaLabel: 'Check domain',
          clearButtonAriaLabel: 'Clear',
          selectMenuLabel: 'TLDs',
          selectMenuSearchablePlaceholder: 'Search TLDs...',
          selectMenuSelectedLabel: 'selected',
          selectMenuSelectedLabelEmpty: 'Select a TLD',
        },
      },
      result: {
        domainAvailable: 'Likely available – confirm with a registrar',
        domainError: 'Check failed — please try again.',
        domainUsed: 'Taken',
        whois: 'WHOIS (who.is)',
        opensInNewTab: 'opens in a new tab',
        copy: 'Copy',
        copied: '{domain} copied',
        copyFailed: 'Copying failed. Please select and copy the domain manually.',
        retry: 'Check again',
      },

      notifications: {
        errorTitle: 'Error',
        generalError:
          'Failed to check domain availability, please try again later.',
        tooManyTlds: '{count} TLDs selected, but only {max} can be checked at once. Please deselect some.',
        noDomainProvided: 'No domain name provided.',
        noTldsSelected: 'Please select at least one valid TLD.',
      },

      schema: {
        searchMin: 'Please enter a domain name',
        searchMax: 'Domain name too long (max {max} characters)',
        searchRegex: 'Only letters, digits and hyphens are allowed (no hyphen at the start or end)',
        unknownTld: 'The TLD {tld} is not supported. Enter the name only and pick TLDs from the list.',
      },

      tldFilter: {
        filterLabel: 'Filter by type',
        actionsLabel: 'Change selection',
        all: 'All TLDs',
        generic: 'Generic',
        country: 'Country',
        selectAll: 'Select all',
        selectFirst: 'Select first {max}',
        deselectAll: 'Deselect all',
        default: 'Default TLDs',
      },
    },

    de: {
      global: {
        imprint: 'Impressum',
        privacyPolicy: 'Datenschutz',
        seoTitle: 'Domain Checker',
        seoDescription:
          'Dieser Domain Checker ist ein Open-Source-Projekt, mit dem du überprüfen kannst, ob eine Domain bereits verwendet wird oder zum Kauf verfügbar ist.',
      },
      header: {
        title: 'JPP\'s Domain Checker',
        subTitle:
          'Überprüfe, ob deine gewünschte Domain in Sekunden verfügbar ist, ohne Werbung.',
      },
      search: {
        title: 'Domain Ergebnisse',
        progress: '{checked} von {total} geprüft',
        done: 'Fertig: {total} geprüft, {available} wahrscheinlich frei, {taken} vergeben, {failed} fehlgeschlagen.',
        dnsDisclaimer:
          'Ergebnisse basieren auf einer DNS-Heuristik (NS/SOA via DNS-over-HTTPS), nicht auf einer Registry/RDAP-Garantie. Bitte vor dem Kauf beim Registrar bestätigen.',
        form: {
          inputLabel: 'Domainname',
          inputPlaceholder: 'z. B. beispiel.de',
          submitButtonAriaLabel: 'Domain prüfen',
          clearButtonAriaLabel: 'Löschen',
          selectMenuLabel: 'TLDs',
          selectMenuSearchablePlaceholder: 'TLDs suchen...',
          selectMenuSelectedLabel: 'ausgewählt',
          selectMenuSelectedLabelEmpty: 'Wähle eine TLD aus',
        },
      },
      result: {
        domainAvailable: 'Wahrscheinlich frei – beim Registrar bestätigen',
        domainError: 'Prüfung fehlgeschlagen – bitte erneut versuchen.',
        domainUsed: 'Vergeben',
        whois: 'WHOIS (who.is)',
        opensInNewTab: 'öffnet in neuem Tab',
        copy: 'Kopieren',
        copied: '{domain} kopiert',
        copyFailed: 'Kopieren fehlgeschlagen. Bitte die Domain manuell markieren und kopieren.',
        retry: 'Erneut prüfen',
      },
      notifications: {
        errorTitle: 'Fehler',
        generalError:
          'Fehler beim Überprüfen der Domainverfügbarkeit, bitte versuche es später erneut.',
        tooManyTlds: '{count} TLDs ausgewählt, pro Suche sind höchstens {max} möglich. Bitte wähle einige ab.',
        noDomainProvided: 'Kein Domainname angegeben.',
        noTldsSelected: 'Bitte wähle mindestens eine gültige TLD aus.',
      },
      schema: {
        searchMin: 'Bitte gib einen Domainnamen ein',
        searchMax: 'Domainname zu lang (max. {max} Zeichen)',
        searchRegex: 'Nur Buchstaben, Ziffern und Bindestriche erlaubt (kein Bindestrich am Anfang oder Ende)',
        unknownTld: 'Die TLD {tld} wird nicht unterstützt. Gib nur den Namen ein und wähle TLDs aus der Liste.',
      },

      tldFilter: {
        filterLabel: 'Nach Typ filtern',
        actionsLabel: 'Auswahl ändern',
        all: 'Alle TLDs',
        generic: 'Generisch',
        country: 'Länder',
        selectAll: 'Alle auswählen',
        selectFirst: 'Erste {max} auswählen',
        deselectAll: 'Alle abwählen',
        default: 'Standard TLDs',
      },
    },
  },
}))
