# Gates y auditorías
Generado 2026-12-14T12:45:57.426Z · main `d37883a7`

- 12 de 13 en verde

| Gate | Hoy | Ayer | Segundos |
| --- | --- | --- | --- |
| typecheck | ✅ | — | 21 |
| web typecheck | ✅ | — | 13 |
| arquitectura | ✅ | — | 10 |
| capacidades | ✅ | — | 42 |
| audit contratos | ✅ | — | 17 |
| audit idempotencia | ✅ | — | 1 |
| audit anclas | ✅ | — | 1 |
| audit tenant-default | ✅ | — | 1 |
| audit coherencia | ✅ | — | 20 |
| secretos | ✅ | — | 1 |
| build servidor | ✅ | — | 16 |
| build web | ✅ | — | 7 |
| lint (biome) | ❌ | — | 5 |

## ❌ lint (biome)
```
       3 │ + ··"batches":·[1,·2,·3,·4,·5,·6],
    11 4 │     "status": "requested",
    12 5 │     "destination": "apps/ui-lab/docs/dashboards/06-settings/mi-empresa"
  

tsconfig.build.json format ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  × Formatter would have printed the following content:
  
    12 12 │   }
    13 13 │   
    14    │ - 
  

tsconfig.json format ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  × Formatter would have printed the following content:
  
    24 24 │   }
    25 25 │   
    26    │ - 
    27    │ - 
    28    │ - 
  

tsconfig.pmv.json format ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  × Formatter would have printed the following content:
  
    1   │ - {"extends":"./tsconfig.json","include":["scripts/pmv-agentes.ts"]}
      1 │ + {·"extends":·"./tsconfig.json",·"include":·["scripts/pmv-agentes.ts"]·}
      2 │ + 
  

check ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  × Some errors were emitted while running checks.
  


```
