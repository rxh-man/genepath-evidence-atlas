# GENEPATH artificial research run

SYNTHETIC input only. No patient data. Research prototype, not a medical device.

## Results

### cftr-variant-decoder

```json
{
  "skill": "cftr-variant-decoder",
  "storedName": "NM_000492.4(CFTR):c.3318T>C (p.Ile1106=)",
  "gene": "CFTR",
  "transcript": "NM_000492.4",
  "change": "c.3318T>C",
  "changeType": "sub",
  "codingPosition": "3318",
  "protein": "p.Ile1106=",
  "proteinEffect": "identity",
  "explanation": [
    "CFTR is the gene name.",
    "The transcript identifies the reference sequence version.",
    "One sequence letter is replaced at the recorded coding position.",
    "The notation describes an unchanged protein letter at this position."
  ],
  "limits": [
    "Parsing a name does not validate the allele or source classification.",
    "The unchanged-letter notation does not by itself establish a benign classification."
  ]
}
```

### hpo-symptom-matcher

```json
{
  "skill": "hpo-symptom-matcher",
  "matchedCount": 1,
  "matchedTerms": [
    "HP:0000002"
  ],
  "status": "Computed exact-ID count",
  "formula": "Number of unique HPO IDs present in both supplied lists",
  "boundary": "A count, never a probability. IDs are not asserted to be current ontology terms without a dated ontology check."
}
```

### medicine-fact-checker

```json
{
  "skill": "medicine-fact-checker",
  "facts": {
    "cpicPairCovered": {
      "value": null,
      "status": "Not yet verified",
      "source": "Source to add",
      "year": null,
      "dateOpened": null,
      "claimFound": false,
      "sha256": null
    },
    "guidelineNamesAllele": {
      "value": null,
      "status": "Not yet verified",
      "source": "Source to add",
      "year": null,
      "dateOpened": null,
      "claimFound": false,
      "sha256": null
    },
    "drugLabelListsVariant": {
      "value": null,
      "status": "Not yet verified",
      "source": "Source to add",
      "year": null,
      "dateOpened": null,
      "claimFound": false,
      "sha256": null
    }
  },
  "qatarAccess": "NOT VERIFIED",
  "boundary": "Each fact is independent. Verification records exact source wording, not a care decision. Synthetic fixtures cannot produce Verified."
}
```

### classificationEngine

```json
{
  "skill": "clinical-variant-reporter",
  "mode": "pure-Python engine only; annotation CLI not executed",
  "engineOutcome": "Uncertain Significance",
  "criteria": [
    "PM2"
  ],
  "clinicalOutcome": "not assessed",
  "limitation": "Artificial coordinates and absent clinical evidence do not establish a biomedical finding. Missing frequency is not proof of absence."
}
```

### publicUpdates

```json
{
  "skillReuse": [
    "pubmed-summariser: opened XML parsed with its existing parser; no AI summary",
    "clinical-trial-finder: existing normaliser executed on the opened file, not live retrieval"
  ],
  "items": [
    {
      "source": "PubMed",
      "id": "00000000",
      "title": "SYNTHETIC research record",
      "publicationDate": "2026",
      "url": "https://pubmed.ncbi.nlm.nih.gov/00000000/",
      "synthetic": true
    },
    {
      "source": "ClinicalTrials.gov",
      "id": "NCT00000000",
      "title": "SYNTHETIC trial record",
      "url": "https://clinicaltrials.gov/study/NCT00000000",
      "synthetic": true
    }
  ],
  "query": {
    "pubmed": "\"cystic fibrosis\"[Title/Abstract] AND (\"2021/01/01\"[Date - Publication] : \"2026/12/05\"[Date - Publication])",
    "trials": "cystic fibrosis"
  },
  "dateOpened": "2026-12-05T08:51:46.065631+00:00",
  "pin": "bc233d45ab09613663dc57f10ba341e20bbbea56",
  "unavailable": [],
  "boundary": "Research list only. Artificial links are examples, not retrieved studies. No clinical claims or live feeds."
}
```

## Boundaries

No clinical or treatment advice. Source access is not claim verification. All three medicine facts remain Not yet verified; Qatar access remains NOT VERIFIED. Artificial publication identifiers are not evidence of real studies. No model or network call was used.
