# Gates y auditorías
Generado 2026-12-23T10:34:32.892Z · main `144f4b658`

- 12 de 13 en verde

| Gate | Hoy | Ayer | Segundos |
| --- | --- | --- | --- |
| typecheck | ✅ | ✅ | 16 |
| web typecheck | ✅ | ✅ | 8 |
| arquitectura | ✅ | ✅ | 8 |
| capacidades | ✅ | ✅ | 45 |
| audit contratos | ✅ | ✅ | 13 |
| audit idempotencia | ✅ | ✅ | 1 |
| audit anclas | ✅ | ✅ | 1 |
| audit tenant-default | ✅ | ✅ | 1 |
| audit coherencia | ✅ | ✅ | 15 |
| secretos | ✅ | ✅ | 1 |
| build servidor | ✅ | ✅ | 12 |
| build web | ✅ | ✅ | 5 |
| lint (biome) | ❌ | ❌ | 4 |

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
