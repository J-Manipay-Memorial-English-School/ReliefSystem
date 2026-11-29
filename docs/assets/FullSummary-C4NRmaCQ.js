import{Y as e,n as t,r as n,w as r,x as i,y as a}from"./index-lJYthSrt.js";var o=e();function s(e){return String(e??``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}function c(e){let{type:t,year:n,month:r,schoolName:i=`School Administration`,teachers:a,absences:o,reliefs:c,lifetimeCounts:l}=e;if(!Number.isInteger(n)||n<2e3||n>2200)throw Error(`Select a valid report year (2000–2200).`);if(t===`monthly`&&(!r||!Number.isInteger(r)||r<1||r>12))throw Error(`Select a valid report month.`);let u=t===`monthly`&&r!==void 0?new Date(n,r-1,1).toLocaleString(`en-US`,{month:`long`}):``,d=t===`monthly`?`${u} ${n}`:`Academic Year ${n}`;function f(e){let i=e.trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(i))return!1;let a=Number(i.slice(0,4)),o=Number(i.slice(5,7));return a===n&&(t===`annual`||o===r)}let p=o.filter(e=>f(e.date)&&(e.absentPeriods?.length??0)>0),m=c.filter(e=>f(e.date)),h=new Set(a.map(e=>e.id)),g=new Set;for(let e of p)h.has(e.teacherId)||g.add(e.teacherId);for(let e of m)h.has(e.reliefTeacherId)||g.add(e.reliefTeacherId);let _=[...[...a].sort((e,t)=>e.name.localeCompare(t.name)),...[...g].map(e=>({id:e,name:`Former / Deleted Teacher`,subjects:[],active:!1}))].map((e,t)=>{let n=p.filter(t=>t.teacherId===e.id),r=new Set(n.map(e=>e.date)),i=n.reduce((e,t)=>e+(t.absentPeriods?.length??0),0),a=m.filter(t=>t.reliefTeacherId===e.id).length;return{number:t+1,name:e.active?e.name:`${e.name} (Inactive)`,subjects:e.subjects.join(`, `)||`—`,absentDays:r.size,absentPeriods:i,reliefCount:a,lifetime:l[e.id]??0}}),v=_.reduce((e,t)=>e+t.absentDays,0),y=_.reduce((e,t)=>e+t.absentPeriods,0),b=_.reduce((e,t)=>e+t.reliefCount,0),x=_.reduce((e,t)=>e+t.lifetime,0),S=_.length===0?`<tr><td colspan="7" class="number">No teacher records available for this period.</td></tr>`:_.map(e=>`
      <tr>
        <td>${e.number}</td>
        <td>${s(e.name)}</td>
        <td>${s(e.subjects)}</td>
        <td class="number">${e.absentDays}</td>
        <td class="number">${e.absentPeriods}</td>
        <td class="number">${e.reliefCount}</td>
        <td class="number">${e.lifetime}</td>
      </tr>
    `).join(``),C=`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>ReliefMS - ${s(d)} Report</title>
  <style>
    @page {
      size: A4 landscape;
      margin: 14mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      font-family: Arial, sans-serif;
      color: #111827;
      font-size: 11px;
      line-height: 1.5;
      margin: 0;
    }
    h1, h2, p {
      margin: 0;
    }
    header {
      text-align: center;
      border-bottom: 2px solid #111827;
      padding-bottom: 14px;
      margin-bottom: 20px;
    }
    header h1 {
      font-size: 20px;
    }
    header h2 {
      font-size: 15px;
      margin-top: 5px;
    }
    header p {
      margin-top: 5px;
      color: #475569;
    }
    .stats {
      display: flex;
      gap: 12px;
      margin-bottom: 20px;
    }
    .stat {
      flex: 1;
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 12px;
      text-align: center;
    }
    .stat strong {
      display: block;
      font-size: 22px;
    }
    .stat span {
      color: #475569;
    }
    h3 {
      font-size: 14px;
      margin-bottom: 10px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th, td {
      border: 1px solid #94a3b8;
      padding: 7px 9px;
      text-align: left;
    }
    th {
      background: #e2e8f0;
    }
    .number {
      text-align: center;
    }
    thead {
      display: table-header-group;
    }
    tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .signatures {
      display: flex;
      justify-content: space-between;
      gap: 40px;
      margin-top: 56px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .signature {
      width: 42%;
      border-top: 1px solid #111827;
      padding-top: 8px;
    }
    .note {
      margin-top: 15px;
      color: #64748b;
      font-size: 10px;
    }
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
    @media screen {
      body {
        max-width: 1100px;
        margin: 30px auto;
        padding: 20px;
      }
    }
  </style>
</head>
<body>
  <header>
    <h1>${s(i)}</h1>
    <h2>
      ${t===`monthly`?`Monthly`:`Annual`}
      Teacher Relief &amp; Absence Summary
    </h2>
    <p>${s(d)}</p>
  </header>
  <div class="stats">
    <div class="stat">
      <strong>${a.length}</strong>
      <span>Teachers</span>
    </div>
    <div class="stat">
      <strong>${v}</strong>
      <span>Recorded Absence Days</span>
    </div>
    <div class="stat">
      <strong>${b}</strong>
      <span>Relief Assignments</span>
    </div>
  </div>
  <h3>Teacher-wise Summary</h3>
  <table>
    <thead>
      <tr>
        <th>No.</th>
        <th>Teacher Name</th>
        <th>Subjects</th>
        <th class="number">Absent Days</th>
        <th class="number">Absent Periods</th>
        <th class="number">Reliefs (${s(d)})</th>
        <th class="number">Lifetime Reliefs</th>
      </tr>
    </thead>
    <tbody>
      ${S}
      <tr>
        <th colspan="3">TOTAL</th>
        <th class="number">${v}</th>
        <th class="number">${y}</th>
        <th class="number">${b}</th>
        <th class="number">${x}</th>
      </tr>
    </tbody>
  </table>
  <p class="note">
    Generated by ReliefMS on
    ${s(new Date().toLocaleDateString(`en-GB`))}.
    Lifetime relief totals cover all recorded academic years.
  </p>
  <div class="signatures">
    <div class="signature">
      Prepared by<br />
      School Administrator
    </div>
    <div class="signature">
      Certified by<br />
      Principal / Signature &amp; School Seal
    </div>
  </div>
</body>
</html>`,w=document.getElementById(`reliefms-print-frame`);w&&w.remove();let T=document.createElement(`iframe`);T.id=`reliefms-print-frame`,T.setAttribute(`aria-hidden`,`true`),T.style.position=`fixed`,T.style.right=`0`,T.style.bottom=`0`,T.style.width=`0`,T.style.height=`0`,T.style.border=`0`,T.srcdoc=C;let E=!1,D=()=>{E||(E=!0,window.setTimeout(()=>{T.remove()},500))},O=!1;T.addEventListener(`load`,()=>{if(O)return;O=!0;let e=T.contentWindow;e?(e.addEventListener(`afterprint`,D,{once:!0}),e.focus(),e.print(),window.setTimeout(D,6e4)):D()},{once:!0}),document.body.appendChild(T)}var l=n(),u=[{id:`teachers`,label:`Teachers`},{id:`absences`,label:`Absence Records`},{id:`reliefs`,label:`Relief Records`},{id:`unavailability`,label:`Period Unavailability`},{id:`counts`,label:`Relief Counts`}];function d({title:e,value:t}){return(0,l.jsxs)(`div`,{className:`rounded-xl border border-slate-700 bg-slate-900 p-5`,children:[(0,l.jsx)(`p`,{className:`text-sm text-slate-400`,children:e}),(0,l.jsx)(`p`,{className:`mt-3 text-3xl font-bold text-cyan-400`,children:t.toLocaleString()})]})}function f(){let{teachers:e,unavailabilities:n,lifetimeCounts:s,schoolName:f,loading:p,error:m,refreshCoreData:h}=t(),[g,_]=(0,o.useState)([]),[v,y]=(0,o.useState)([]),[b,x]=(0,o.useState)(null),[S,C]=(0,o.useState)(!0),[w,T]=(0,o.useState)(``),[E,D]=(0,o.useState)(``),[O,k]=(0,o.useState)(`teachers`),[A,j]=(0,o.useState)(``),[M,N]=(0,o.useState)(0),[P,F]=(0,o.useState)(()=>String(new Date().getFullYear())),[I,L]=(0,o.useState)(()=>{let e=new Date().getMonth();return e===0?12:e});(0,o.useEffect)(()=>{let e=!0;async function t(){C(!0);try{let[t,n,o]=await Promise.all([a(),r(),i()]);if(!e)return;_(t),y(n),x(o.year),T(``)}catch(t){if(!e)return;T(t instanceof Error?t.message:`Unable to load school summary.`)}finally{e&&C(!1)}}return t(),()=>{e=!1}},[M]);let R=(0,o.useMemo)(()=>{let t=new Map;for(let n of e)t.set(n.id,n.name);return t},[e]);function z(e){return R.get(e)??`Unknown teacher`}let B=(0,o.useMemo)(()=>Object.values(s).reduce((e,t)=>e+t,0),[s]),V=A.trim().toLowerCase(),H=(0,o.useMemo)(()=>e.filter(e=>`${e.name} ${e.subjects.join(` `)}`.toLowerCase().includes(V)),[e,V]),U=(0,o.useMemo)(()=>g.filter(e=>`${R.get(e.teacherId)??`Unknown teacher`} ${e.date} ${e.reason} ${e.absentPeriods.join(` `)}`.toLowerCase().includes(V)),[g,R,V]),W=(0,o.useMemo)(()=>v.filter(e=>`${e.date} ${e.className} ${e.subject} ${R.get(e.absentTeacherId)??`Unknown teacher`} ${R.get(e.reliefTeacherId)??`Unknown teacher`}`.toLowerCase().includes(V)),[v,R,V]),G=(0,o.useMemo)(()=>n.filter(e=>`${R.get(e.teacherId)??`Unknown teacher`} ${e.scope} ${e.date??``} ${e.day??``} ${e.reason} ${e.periods.join(` `)}`.toLowerCase().includes(V)),[n,R,V]),K=(0,o.useMemo)(()=>[...e].filter(e=>e.name.toLowerCase().includes(V)).sort((e,t)=>(s[t.id]??0)-(s[e.id]??0)),[e,V,s]),q=`px-4 py-3 text-sm text-slate-300`,J=`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400`;function Y(){T(``),D(``),h(!0),N(e=>e+1)}function X(t){if(b===null)return;D(``);let n=Number.parseInt(P.trim(),10);try{c({type:t,year:n,month:I,schoolName:f,teachers:e,absences:g,reliefs:v,lifetimeCounts:s})}catch(e){D(e instanceof Error?e.message:`Could not open print report.`)}}let Z=Math.max(b??2200,2200),ee=O===`reliefs`?6:O===`teachers`||O===`absences`||O===`unavailability`?4:3,te=O===`teachers`?H.length:O===`absences`?U.length:O===`reliefs`?W.length:O===`unavailability`?G.length:K.length,Q=S||p,$=w||m;return(0,l.jsxs)(`div`,{className:`space-y-6`,children:[(0,l.jsxs)(`div`,{className:`flex flex-wrap items-start justify-between gap-4`,children:[(0,l.jsxs)(`div`,{children:[(0,l.jsx)(`h1`,{className:`text-2xl font-bold text-white sm:text-3xl`,children:`Full School Summary`}),(0,l.jsx)(`p`,{className:`mt-2 text-sm text-slate-400`,children:`Teacher records, absence history, relief assignments, period-level unavailability, and lifetime relief statistics.`}),b!==null&&(0,l.jsxs)(`p`,{className:`mt-2 text-xs text-cyan-400`,children:[`Current Academic Year: `,b]})]}),(0,l.jsx)(`button`,{type:`button`,onClick:Y,disabled:Q,className:`rounded-lg border border-cyan-500/50 px-4 py-2 text-sm font-medium text-cyan-300 hover:bg-cyan-500/10 disabled:opacity-50`,children:`Refresh Data`})]}),$&&(0,l.jsx)(`div`,{role:`alert`,className:`rounded-xl border border-red-800 bg-red-950/40 p-4 text-sm text-red-300`,children:$}),Q&&(0,l.jsx)(`p`,{className:`text-sm text-slate-400`,children:`Loading school records...`}),!Q&&b!==null&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsxs)(`div`,{className:`grid gap-4 sm:grid-cols-2 lg:grid-cols-4`,children:[(0,l.jsx)(d,{title:`Total Teachers`,value:e.length}),(0,l.jsx)(d,{title:`Total Absences`,value:g.length}),(0,l.jsx)(d,{title:`Total Relief Assignments`,value:v.length}),(0,l.jsx)(d,{title:`Lifetime Reliefs`,value:B})]}),(0,l.jsxs)(`section`,{className:`rounded-xl border border-slate-700 bg-slate-900 p-5`,children:[(0,l.jsx)(`h2`,{className:`text-lg font-semibold text-white`,children:`Printable Teacher Summary Reports`}),(0,l.jsx)(`p`,{className:`mt-1 text-xs text-slate-400`,children:`Generate monthly or annual teacher-wise absence and relief reports for administration review.`}),(0,l.jsxs)(`div`,{className:`mt-4 flex flex-wrap items-end gap-4`,children:[(0,l.jsxs)(`div`,{children:[(0,l.jsx)(`label`,{htmlFor:`report-year`,className:`mb-1 block text-xs text-slate-400`,children:`Year`}),(0,l.jsx)(`input`,{id:`report-year`,type:`number`,min:2e3,max:Z,value:P,onChange:e=>F(e.target.value),className:`w-28 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white`})]}),(0,l.jsxs)(`div`,{children:[(0,l.jsx)(`label`,{htmlFor:`report-month`,className:`mb-1 block text-xs text-slate-400`,children:`Month (for Monthly Report)`}),(0,l.jsx)(`select`,{id:`report-month`,value:I,onChange:e=>L(Number(e.target.value)),className:`rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white`,children:[`January`,`February`,`March`,`April`,`May`,`June`,`July`,`August`,`September`,`October`,`November`,`December`].map((e,t)=>(0,l.jsx)(`option`,{value:t+1,children:e},e))})]}),(0,l.jsx)(`button`,{type:`button`,onClick:()=>X(`monthly`),className:`rounded-lg bg-cyan-500 px-5 py-2 font-semibold text-slate-950 hover:bg-cyan-400`,children:`Print Monthly Report`}),(0,l.jsx)(`button`,{type:`button`,onClick:()=>X(`annual`),className:`rounded-lg border border-cyan-500 px-5 py-2 font-semibold text-cyan-300 hover:bg-cyan-500/10`,children:`Print Annual Report`})]}),E&&(0,l.jsx)(`p`,{role:`alert`,className:`mt-3 text-sm text-red-400`,children:E})]}),(0,l.jsxs)(`section`,{className:`rounded-xl border border-slate-700 bg-slate-900`,children:[(0,l.jsxs)(`div`,{className:`border-b border-slate-700 p-5`,children:[(0,l.jsx)(`h2`,{className:`text-lg font-semibold text-white`,children:`Detailed School Records`}),(0,l.jsx)(`p`,{className:`mt-1 text-xs text-slate-400`,children:`Read-only information from your school database.`}),(0,l.jsx)(`div`,{role:`tablist`,"aria-label":`School record categories`,className:`mt-5 flex flex-wrap gap-2`,children:u.map(e=>(0,l.jsx)(`button`,{type:`button`,role:`tab`,"aria-selected":O===e.id,onClick:()=>{k(e.id),j(``)},className:`rounded-lg px-3 py-2 text-sm transition-colors ${O===e.id?`bg-cyan-500 font-semibold text-slate-950`:`bg-slate-800 text-slate-300 hover:bg-slate-700`}`,children:e.label},e.id))}),(0,l.jsx)(`input`,{type:`search`,value:A,onChange:e=>j(e.target.value),placeholder:`Search records...`,"aria-label":`Search school records`,className:`mt-5 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400`})]}),(0,l.jsx)(`div`,{className:`overflow-x-auto`,children:(0,l.jsxs)(`table`,{className:`w-full min-w-[600px] border-collapse`,children:[(0,l.jsx)(`thead`,{className:`bg-slate-800/70`,children:(0,l.jsxs)(`tr`,{children:[O===`teachers`&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(`th`,{className:J,children:`Teacher`}),(0,l.jsx)(`th`,{className:J,children:`Subjects`}),(0,l.jsx)(`th`,{className:J,children:`Status`}),(0,l.jsx)(`th`,{className:J,children:`Lifetime Reliefs`})]}),O===`absences`&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(`th`,{className:J,children:`Date`}),(0,l.jsx)(`th`,{className:J,children:`Absent Teacher`}),(0,l.jsx)(`th`,{className:J,children:`Absent Periods`}),(0,l.jsx)(`th`,{className:J,children:`Reason`})]}),O===`reliefs`&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(`th`,{className:J,children:`Date`}),(0,l.jsx)(`th`,{className:J,children:`Period`}),(0,l.jsx)(`th`,{className:J,children:`Class`}),(0,l.jsx)(`th`,{className:J,children:`Absent Teacher`}),(0,l.jsx)(`th`,{className:J,children:`Relief Teacher`}),(0,l.jsx)(`th`,{className:J,children:`Subject`})]}),O===`unavailability`&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(`th`,{className:J,children:`Teacher`}),(0,l.jsx)(`th`,{className:J,children:`Schedule`}),(0,l.jsx)(`th`,{className:J,children:`Periods`}),(0,l.jsx)(`th`,{className:J,children:`Reason`})]}),O===`counts`&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)(`th`,{className:J,children:`Teacher`}),(0,l.jsx)(`th`,{className:J,children:`Status`}),(0,l.jsx)(`th`,{className:J,children:`Lifetime Relief Count`})]})]})}),(0,l.jsxs)(`tbody`,{className:`divide-y divide-slate-800`,children:[te===0&&(0,l.jsx)(`tr`,{children:(0,l.jsx)(`td`,{colSpan:ee,className:`px-4 py-8 text-center text-sm text-slate-400`,children:`No matching records found.`})}),O===`teachers`&&H.map(e=>(0,l.jsxs)(`tr`,{className:`hover:bg-slate-800/40`,children:[(0,l.jsx)(`td`,{className:q,children:e.name}),(0,l.jsx)(`td`,{className:q,children:e.subjects.join(`, `)||`—`}),(0,l.jsx)(`td`,{className:q,children:e.active?`Active`:`Inactive`}),(0,l.jsx)(`td`,{className:q,children:s[e.id]??0})]},e.id)),O===`absences`&&U.map(e=>(0,l.jsxs)(`tr`,{className:`hover:bg-slate-800/40`,children:[(0,l.jsx)(`td`,{className:q,children:e.date}),(0,l.jsx)(`td`,{className:q,children:z(e.teacherId)}),(0,l.jsx)(`td`,{className:q,children:e.absentPeriods.join(`, `)}),(0,l.jsx)(`td`,{className:q,children:e.reason||`—`})]},e.id)),O===`reliefs`&&W.map(e=>(0,l.jsxs)(`tr`,{className:`hover:bg-slate-800/40`,children:[(0,l.jsx)(`td`,{className:q,children:e.date}),(0,l.jsx)(`td`,{className:q,children:e.period}),(0,l.jsx)(`td`,{className:q,children:e.className}),(0,l.jsx)(`td`,{className:q,children:z(e.absentTeacherId)}),(0,l.jsx)(`td`,{className:q,children:z(e.reliefTeacherId)}),(0,l.jsx)(`td`,{className:q,children:e.subject})]},e.id)),O===`unavailability`&&G.map(e=>(0,l.jsxs)(`tr`,{className:`hover:bg-slate-800/40`,children:[(0,l.jsx)(`td`,{className:q,children:z(e.teacherId)}),(0,l.jsx)(`td`,{className:q,children:e.scope===`date`?`Date: ${e.date??`—`}`:`Every ${e.day??`—`}`}),(0,l.jsx)(`td`,{className:q,children:e.periods.map(e=>`P${e}`).join(`, `)}),(0,l.jsx)(`td`,{className:q,children:e.reason||`—`})]},e.id)),O===`counts`&&K.map(e=>(0,l.jsxs)(`tr`,{className:`hover:bg-slate-800/40`,children:[(0,l.jsx)(`td`,{className:q,children:e.name}),(0,l.jsx)(`td`,{className:q,children:e.active?`Active`:`Inactive`}),(0,l.jsx)(`td`,{className:q,children:(0,l.jsx)(`span`,{className:`font-bold text-cyan-400`,children:s[e.id]??0})})]},e.id))]})]})}),(0,l.jsxs)(`div`,{className:`border-t border-slate-700 px-5 py-4 text-xs text-slate-400`,children:[O===`teachers`&&`${H.length} teacher records`,O===`absences`&&`${U.length} absence records`,O===`reliefs`&&`${W.length} relief records`,O===`unavailability`&&`${G.length} unavailability records`,O===`counts`&&`${K.length} teachers`]})]}),(0,l.jsx)(`p`,{className:`text-xs leading-5 text-slate-500`,children:`Lifetime relief counts are retrieved separately from the academic-year records and are intended to remain cumulative across academic-year rollovers.`})]})]})}export{f as default};