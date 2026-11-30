
# Indice degli artefatti progettuali

I documenti approvati sono la specifica, non un suggerimento. I TM caricano e verificano le conversioni; i PM approvano eventuali revisioni. Conservare ID, priorità, nomi, tipi, molteplicità, sequenze e condizioni. Nessun artefatto di esempio va spacciato per quello ufficiale. Pubblicare solo documenti autorizzati, privi di credenziali, informazioni riservate e dati personali non necessari.

| Percorso | Contenuto da mantenere | Formato |
| --- | --- | --- |
| `originali/` | RAD, SDD, Design Pattern Document, Category Partition e specifiche tecniche approvate | Originale/PDF, se autorizzato |
| `rad/requisiti-funzionali.md` | RF e relative priorità (High/Medium/Low) | Markdown |
| `rad/requisiti-non-funzionali.md` | RNF | Markdown |
| `rad/glossario.md` | Terminologia del dominio | Markdown |
| `rad/uc/` | Un file per Use Case, nome con ID reale del RAD | Markdown |
| `modelli/class.drawio` | Class Diagram (o più file se suddiviso nel RAD, indicizzati) | Draw.io XML non compresso / PlantUML |
| `modelli/sequence/` | Sequence Diagram con ID coerenti | Draw.io XML non compresso / PlantUML |
| `modelli/statechart/`, `modelli/activity/` | Statechart e Activity Diagram | Draw.io XML non compresso / PlantUML |
| `modelli/mockups/` | Mockup pertinenti | Immagini originali |
| `sdd/architecture.md` | Architettura e sottosistemi | Markdown |
| `sdd/component.drawio`, `sdd/deployment.drawio` | Component e Deployment Diagram | Draw.io XML non compresso / PlantUML |
| `sdd/design-goals.md` | DG, trade-off e riferimenti RNF | Markdown |
| `design-patterns/` | Design pattern documentati, adozione opzionale | Markdown + sorgente UML leggibile |
| `test/` | Category Partition per UC, parametri/oggetti, categorie/scelte/vincoli, frame, test case, oracoli, ID | Markdown |
| `contratti/` | Eventuali interfacce software condivise non già sufficientemente documentate | Markdown / riferimenti al codice e ai modelli |
| `specifiche-tecniche/` | Stack approvato, istruzioni e scelta LLM | Markdown |

Per ogni file derivato indicare origine (documento, versione, sezione/pagina), data e revisore. Mantenere Draw.io in XML non compresso o PlantUML, indicando i percorsi effettivi. Non caricare backup `.drawio.bkp`; SVG facoltativo per consultazione grafica.

I TM che utilizzano Cline verificano in modalità Plan la ricostruzione di elementi, relazioni, messaggi/ordine e condizioni senza modifiche; in caso di ambiguità concordano una rappresentazione testuale alternativa e ne verificano la fedeltà.

Evitare duplicazioni non necessarie. I modelli approvati modificati si aggiornano insieme al codice nella relativa PR; per gli originali seguire anche il processo documentale del team.

In caso di divergenza tra un originale approvato e la sua conversione, fermarsi e richiedere ai PM la verifica della versione di riferimento; allineare i due artefatti senza modifiche autonome.

Mantenere aggiornata la matrice di tracciabilità già adottata dal team, collegando le evidenze implementative e di test quando disponibili.

## Relazione tra artefatti e implementazione

La Category Partition è progettata da persone sugli UC. Il codice può essere organizzato per funzionalità e sottosistemi: il task specifica RF/RNF e UC pertinenti, oppure criteri tecnici per task infrastrutturali.

La copertura High è requisito del rilascio, non un vincolo che ogni singolo task realizzi tutti gli UC.

## Coordinamento delle interfacce software

Per consentire lo sviluppo concorrente, durante PRE-02 i TM concordano gli aspetti tecnici condivisi tra più funzionalità e sottosistemi.

Durante il planning dei singoli task, i TM interessati raffinano le interfacce specifiche e individuano le unità software da verificare.

Riutilizzare le informazioni già presenti negli artefatti approvati e nel codice. Eventuali decisioni aggiuntive possono essere documentate nei task YouTrack oppure, quando rilevanti per più funzionalità, nella directory [contratti/](contratti/README.md).

Non è richiesta la produzione di un documento delle interfacce per ciascun UC.

## Tracciabilità del testing

Il tester utilizza la Category Partition, i test frame, i test case, gli oracoli approvati e le interfacce concordate, senza ricavare gli attesi dai corpi delle unità software.

Garantire la tracciabilità:

UC → frame → test case → unità/metodo → test automatizzato → esito.

Distinguere comportamenti coperti completamente o parzialmente a livello unitario e comportamenti non verificabili a tale livello.

Segnalare ai PM eventuali lacune, ambiguità e limitazioni, senza dichiarare verifiche non effettuate.

Le evidenze possono essere mantenute nei file di test, nei task YouTrack o nelle Pull Request attraverso riferimenti univoci, evitando duplicazioni.
