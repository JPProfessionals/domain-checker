export default defineI18nConfig(() => ({
  legacy: false,
  locale: 'en',
  messages: {
    en: {
      // Read by nuxt-site-config, e.g. for the WebPage node of the JSON-LD
      nuxtSiteConfig: {
        description:
          'Check whether a domain name is likely still available, across more than 500 TLDs and up to 50 at once. Free, open source and without ads.',
      },
      global: {
        imprint: 'Imprint',
        privacyPolicy: 'Privacy',
        seoTitle: 'Domain name checker: is it available?',
        seoDescription:
          'Check whether a domain name is likely still available, across more than 500 TLDs and up to 50 at once. Free, open source and without ads.',
        ogImageAlt: 'JPP\'s Domain Checker: check whether your domain name is available',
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

      faq: {
        title: 'Questions and answers',
        items: {
          how: {
            question: 'How does the domain check work?',
            answer: 'Your browser asks Cloudflare\'s public DNS service (1.1.1.1) for the NS and SOA records of each domain. If there are records, the domain is taken. If there are none, it is likely available.',
          },
          reliable: {
            question: 'How reliable is the result?',
            answer: 'It is a good first hint, not a guarantee. Registered domains without public name servers as well as reserved or premium names can be misjudged. Always confirm with a registrar before you buy. A failed lookup is shown as failed, never as available.',
          },
          privacy: {
            question: 'What happens to my search?',
            answer: 'The checked domain names go from your browser to Cloudflare. Your search is also added to the page address so you can share it. If you open or reload such a link, the address can appear in the server logs of our host, Vercel. Our usage statistics do not contain the search.',
          },
          cost: {
            question: 'Does it cost anything?',
            answer: 'No. The domain checker is free and has no ads. You cannot register domains here, that is what a registrar is for.',
          },
          openSource: {
            question: 'Is the domain checker open source?',
            answer: 'Yes. The source code is on GitHub under the MIT license, so you can read, change and host it yourself.',
          },
        },
      },
      errorPage: {
        home: 'Go to the domain checker',
        notFound: {
          title: 'Page not found',
          description: 'There is nothing at this address. You can check a domain name on the home page.',
        },
        generic: {
          title: 'Something went wrong',
          description: 'The page could not be loaded. Please try again from the home page.',
        },
      },
    },

    de: {
      // Read by nuxt-site-config, e.g. for the WebPage node of the JSON-LD
      nuxtSiteConfig: {
        description:
          'Prüfe in Sekunden, ob deine Wunschdomain wahrscheinlich noch frei ist: über 500 Endungen, bis zu 50 auf einmal. Kostenlos, Open Source, ohne Werbung.',
      },
      global: {
        imprint: 'Impressum',
        privacyPolicy: 'Datenschutz',
        seoTitle: 'Domain prüfen: Ist deine Domain frei?',
        seoDescription:
          'Prüfe in Sekunden, ob deine Wunschdomain wahrscheinlich noch frei ist: über 500 Endungen, bis zu 50 auf einmal. Kostenlos, Open Source, ohne Werbung.',
        ogImageAlt: 'JPP\'s Domain Checker: Prüfe, ob deine Domain frei ist',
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

      faq: {
        title: 'Fragen und Antworten',
        items: {
          how: {
            question: 'Wie wird eine Domain geprüft?',
            answer: 'Dein Browser fragt beim öffentlichen DNS-Dienst von Cloudflare (1.1.1.1) die NS- und SOA-Einträge jeder Domain ab. Gibt es Einträge, ist die Domain vergeben. Gibt es keine, ist sie wahrscheinlich frei.',
          },
          reliable: {
            question: 'Wie zuverlässig ist das Ergebnis?',
            answer: 'Es ist ein guter erster Hinweis, aber keine Garantie. Registrierte Domains ohne öffentliche Nameserver sowie reservierte oder Premium-Namen können falsch eingeschätzt werden. Bestätige das Ergebnis vor dem Kauf immer beim Registrar. Eine fehlgeschlagene Abfrage wird als Fehler angezeigt, nie als frei.',
          },
          privacy: {
            question: 'Was passiert mit meiner Suche?',
            answer: 'Die geprüften Domainnamen gehen von deinem Browser an Cloudflare. Außerdem steht deine Suche in der Seitenadresse, damit du sie teilen kannst. Beim Öffnen oder Neuladen eines solchen Links kann die Adresse in den Server-Logs unseres Hosters Vercel auftauchen. Unsere Nutzungsstatistik enthält den Suchbegriff nicht.',
          },
          cost: {
            question: 'Kostet die Domain-Prüfung etwas?',
            answer: 'Nein. Der Domain Checker ist kostenlos und werbefrei. Registrieren kannst du Domains hier nicht, dafür brauchst du einen Registrar.',
          },
          openSource: {
            question: 'Ist der Domain Checker Open Source?',
            answer: 'Ja. Der Quellcode steht unter der MIT-Lizenz auf GitHub. Du kannst ihn lesen, anpassen und selbst hosten.',
          },
        },
      },
      errorPage: {
        home: 'Zum Domain Checker',
        notFound: {
          title: 'Seite nicht gefunden',
          description: 'Unter dieser Adresse gibt es nichts. Auf der Startseite kannst du eine Domain prüfen.',
        },
        generic: {
          title: 'Etwas ist schiefgelaufen',
          description: 'Die Seite konnte nicht geladen werden. Bitte versuche es über die Startseite noch einmal.',
        },
      },
    },
  },
}))
