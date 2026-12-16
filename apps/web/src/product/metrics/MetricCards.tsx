import {measureLabel} from "./calculation";
import type {OperationalMetric} from "./operational";
export function MetricCards({metrics}:{metrics:readonly OperationalMetric[]}){
 return <div className="av-kpis">{metrics.map(metric=><article key={metric.id} className="av-card av-kpi"><div>
 <span>{metric.label}</span><strong>{measureLabel(metric.measure)}</strong>
 <small>{[metric.period,metric.scope].filter(Boolean).join(" · ")}</small>
 </div></article>)}</div>;
}
