import {metricLabel} from "../base/language";
import type {OperationalMetric} from "./operational";
export function MetricCards({metrics}:{metrics:readonly OperationalMetric[]}){
 return <div className="av-kpis">{metrics.map(metric=><article key={metric.id} className="av-card av-kpi"><div>
 <span>{metric.label}</span><strong>{metricLabel(metric.measure.value)}</strong>
 <small>{metric.period} · {metric.scope}</small>
 </div></article>)}</div>;
}
