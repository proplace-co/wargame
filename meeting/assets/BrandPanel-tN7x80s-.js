import{r as c,j as n}from"./index-BI5yDpmh.js";import{u as me,F as ge}from"./useTenants-BaSW7zhA.js";import"./api-DSswi1yv.js";const he=[{id:"fr",label:"FR"},{id:"en",label:"EN"},{id:"both",label:"FR + EN"}];function N(e){const s=String((e==null?void 0:e.lang)||"").toLowerCase();return s==="fr"||s==="en"?s:""}function Z(e){return e==="fr"||e==="en"||e==="both"?e:"both"}function ee(e,s){const a=Z(s);return(e||[]).filter(t=>{const r=N(t);return!r||a==="both"||r===a})}function ne(e){return[e==null?void 0:e.assets,e==null?void 0:e.logoPreviews,...((e==null?void 0:e.templates)||[]).map(a=>a==null?void 0:a.previews)].some(a=>(a||[]).some(t=>!!N(t)))}function fe(e,s){const a=(e==null?void 0:e.previews)||(e!=null&&e.example?[{url:e.example,label:"Exemple"}]:[]),t=ee(a,s);return t.length?t:a}function be(e,s){if(e==null||e==="")return[];if(typeof e=="string")return[{lang:"",text:e}];const a=Z(s),r=(a==="both"?["fr","en"]:[a]).filter(l=>e[l]).map(l=>({lang:l,text:e[l]}));if(r.length)return r;const i=e.fr||e.en;return i?[{lang:e.fr?"fr":"en",text:i}]:[]}function ve(e){const s=N(e),a=(e==null?void 0:e.label)||"";return s?`${s.toUpperCase()} · ${a}`:a}function xe(e){if(!e||typeof e!="string")return!1;const s=e.split(/[?#]/)[0];return/\.(png|jpe?g|webp|gif|svg)$/i.test(s)}const ye={id:"guide",label:"🧭 Guide"},Se=[{id:"synthese",label:"Synthèse",file:"synthese.md"},{id:"comptes",label:"Comptes réseaux",file:"guide-comptes.md"},{id:"liens",label:"Liens et suivi",file:"liens-suivi.md"},{id:"pub",label:"Pub payante",file:"pub-payante.md"}],$="#onglet-";function Te(e,s){const a=String(e||"");if(!a.startsWith($))return null;const t=a.slice($.length);return(s||[]).some(r=>r&&r.id===t)?t:null}const J="À valider par Alexandre";function ke(e){var s;return Array.isArray((s=e==null?void 0:e.guide)==null?void 0:s.tabs)&&e.guide.tabs.some(a=>a&&typeof a.md=="string"&&a.md.trim())}function qe(e,s){const a=Array.isArray(s)?s:[];return ke(e)?[...a,ye]:a}const v={fence:/^\s*```/,container:/^:::([a-z]+)\s*(.*)$/,containerEnd:/^:::\s*$/,heading:/^(#{1,6})\s+(.*)$/,hr:/^(?:-{3,}|\*{3,}|_{3,})\s*$/,quote:/^\s*>\s?/,list:/^( *)([-*+]|\d+[.)])\s+(.*)$/,tableSep:/^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)*\|?\s*$/},C=e=>!e||!e.trim(),F=e=>(/^ */.exec(e)||[""])[0].length,B=e=>/\d/.test(e);function se(e,s){return e.trim().startsWith("|")&&s!=null&&v.tableSep.test(s)}function ae(e,s){const a=e.trim();return v.fence.test(e)||v.container.test(a)||v.containerEnd.test(a)||v.heading.test(a)||v.hr.test(a)||v.quote.test(e)||v.list.test(e)||se(e,s)}function K(e){let s=e.trim();s.startsWith("|")&&(s=s.slice(1)),s.endsWith("|")&&!s.endsWith("\\|")&&(s=s.slice(0,-1));const a=[];let t="",r=!1;for(let i=0;i<s.length;i+=1){const l=s[i];if(l==="\\"&&s[i+1]==="|"){t+="|",i+=1;continue}if(l==="`"&&(r=!r),l==="|"&&!r){a.push(t.trim()),t="";continue}t+=l}return a.push(t.trim()),a}function Ae(e){const s=e.filter(t=>!C(t)).map(F),a=s.length?Math.min(...s):0;return e.map(t=>t.slice(Math.min(a,F(t))))}function Le(e,s){const a=v.list.exec(e[s]),t=a[1].length,r=B(a[2]),i={type:"list",ordered:r,start:r?parseInt(a[2],10):1,items:[]};let l=null,o=s;for(;o<e.length;){const d=e[o];if(C(d)){let g=o+1;for(;g<e.length&&C(e[g]);)g+=1;if(g>=e.length){o=g;break}const y=v.list.exec(e[g]),f=F(e[g]);if(l&&f>t&&f>=Math.min(l.contentIndent,t+2)){for(let S=o;S<g;S+=1)l.lines.push("");o=g;continue}if(y&&y[1].length===t&&B(y[2])===r){o=g;continue}break}const u=v.list.exec(d),m=F(d);if(u&&u[1].length===t){if(B(u[2])!==r)break;l={lines:[u[3]],contentIndent:t+u[2].length+1},i.items.push(l),o+=1;continue}if(l&&m>t){l.lines.push(d.slice(Math.min(m,l.contentIndent))),o+=1;continue}if(l&&!ae(d,e[o+1])&&!C(e[o-1])){l.lines.push(d.trim()),o+=1;continue}break}return i.items=i.items.map(d=>({children:U(d.lines)})),[i,o]}function U(e){const s=[];let a=0;for(;a<e.length;){const t=e[a],r=t.trim();if(C(t)){a+=1;continue}if(v.fence.test(t)){const d=[];for(a+=1;a<e.length&&!v.fence.test(e[a]);)d.push(e[a]),a+=1;a+=1,s.push({type:"code",text:Ae(d).join(`
`)});continue}const i=v.container.exec(r);if(i){const d=[];let u=1;for(a+=1;a<e.length;){const m=e[a].trim();if(v.container.test(m))u+=1;else if(v.containerEnd.test(m)&&(u-=1,u===0))break;d.push(e[a]),a+=1}a+=1,s.push({type:i[1]==="details"?"details":"callout",kind:i[1],title:i[2].trim(),children:U(d)});continue}if(v.containerEnd.test(r)){a+=1;continue}const l=v.heading.exec(r);if(l){s.push({type:"heading",level:l[1].length,text:l[2].trim()}),a+=1;continue}if(v.hr.test(r)){s.push({type:"hr"}),a+=1;continue}if(v.quote.test(t)){const d=[];for(;a<e.length&&v.quote.test(e[a]);)d.push(e[a].replace(v.quote,"")),a+=1;s.push({type:"quote",children:U(d)});continue}if(se(t,e[a+1])){const d=K(t),u=[];for(a+=2;a<e.length&&e[a].trim().startsWith("|");)u.push(K(e[a])),a+=1;s.push({type:"table",head:d,rows:u});continue}if(v.list.test(t)){const[d,u]=Le(e,a);s.push(d),a=u;continue}const o=[r];for(a+=1;a<e.length&&!C(e[a])&&!ae(e[a],e[a+1]);)o.push(e[a].trim()),a+=1;s.push({type:"p",text:o.join(" ")})}return s}function je(e){return typeof e!="string"||!e.trim()?[]:U(e.replace(/\r\n?/g,`
`).replace(/\t/g,"    ").split(`
`))}const te=e=>e.type==="heading"&&(e.level===2||e.level===3&&/^\d+\.\d+\s/.test(e.text));function we(e){return(e||[]).filter(te).map(s=>({level:s.level,text:s.text}))}const Ie=/^(?:https?:\/\/|mailto:|\/(?!\/)|#)/i;function Ee(e){const s=String(e||"").trim();return Ie.test(s)?s:null}const Ce=/(`([^`]+)`)|(\*\*(.+?)\*\*)|(\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\))|(https?:\/\/[^\s<>()`]*[^\s<>()`.,;:!?»"'])|(<br\s*\/?>)|(\*([^*\s](?:[^*]*[^*\s])?)\*)/g;function Q(e,s){const a=String(e).split(J);if(a.length===1)return[e];const t=[];return a.forEach((r,i)=>{i>0&&t.push(c.createElement("span",{key:`${s}-v${i}`,className:"bg-badge"},J)),r&&t.push(r)}),t}function L(e,s="i"){const a=String(e??""),t=[];let r=0,i=0;const l=new RegExp(Ce.source,"g");let o;for(;(o=l.exec(a))!==null;){o.index>r&&t.push(...Q(a.slice(r,o.index),`${s}-t${i}`));const d=`${s}-${i}`;if(o[1])t.push(c.createElement("code",{key:d,className:"bg-code-inline"},o[2]));else if(o[3])t.push(c.createElement("strong",{key:d},L(o[4],d)));else if(o[5]){const u=Ee(o[7]),m=L(o[6],d);t.push(u?c.createElement("a",{key:d,href:u,target:u.startsWith("#")?void 0:"_blank",rel:"noreferrer",className:"bg-link"},m):c.createElement(c.Fragment,{key:d},m))}else o[8]?t.push(c.createElement("a",{key:d,href:o[8],target:"_blank",rel:"noreferrer",className:"bg-link bg-url"},o[8])):o[9]?t.push(c.createElement("br",{key:d})):o[10]&&t.push(c.createElement("em",{key:d},L(o[11],d)));r=l.lastIndex,i+=1}return r<a.length&&t.push(...Q(a.slice(r),`${s}-t${i}`)),t}function Me(e){return String(e||"").replace(/<br\s*\/?>/g," ").replace(/[`*]/g,"").trim()}const P=e=>({...e,nested:!0});function Pe(e,s,a){switch(e.type){case"heading":{const t=Math.min(e.level,4),r=te(e)&&!a.nested?`${a.idPrefix}-s${a.section++}`:void 0;return c.createElement(`h${t+1}`,{key:s,id:r,className:`bg-h${t}`},L(e.text,s))}case"p":return c.createElement("p",{key:s,className:"bg-p"},L(e.text,s));case"hr":return c.createElement("hr",{key:s,className:"bg-hr"});case"code":return c.createElement("pre",{key:s,className:"bg-pre"},c.createElement("code",null,e.text));case"quote":return c.createElement("blockquote",{key:s,className:"bg-quote"},E(e.children,P(a),s));case"callout":return c.createElement("div",{key:s,className:`bg-callout bg-callout-${e.kind}`,role:"note"},e.title?c.createElement("div",{className:"bg-callout-title"},L(e.title,`${s}-t`)):null,E(e.children,P(a),s));case"details":return c.createElement("details",{key:s,className:"bg-details"},c.createElement("summary",null,L(e.title||"Détails",`${s}-s`)),c.createElement("div",{className:"bg-details-body"},E(e.children,P(a),s)));case"table":{const t=Math.max(e.head.length,...e.rows.map(i=>i.length)),r=Array.from({length:t},(i,l)=>Me(e.head[l]));return c.createElement("div",{key:s,className:"bg-table-wrap"},c.createElement("table",{className:"bg-table"},c.createElement("thead",null,c.createElement("tr",null,r.map((i,l)=>c.createElement("th",{key:l},L(e.head[l]||"",`${s}-h${l}`))))),c.createElement("tbody",null,e.rows.map((i,l)=>c.createElement("tr",{key:l},r.map((o,d)=>c.createElement("td",{key:d,"data-label":o},L(i[d]||"",`${s}-${l}-${d}`))))))))}case"list":{const t=e.items.map((r,i)=>{const l=r.children.length===1&&r.children[0].type==="p";return c.createElement("li",{key:i,className:"bg-li"},l?L(r.children[0].text,`${s}-${i}`):E(r.children,P(a),`${s}-${i}`))});return e.ordered?c.createElement("ol",{key:s,className:"bg-ol",start:e.start!==1?e.start:void 0},t):c.createElement("ul",{key:s,className:"bg-ul"},t)}default:return null}}function E(e,s={idPrefix:"guide",section:0},a="b"){return(e||[]).map((t,r)=>Pe(t,`${a}-${r}`,s))}function Oe(e){if(typeof document>"u")return;const s=document.getElementById(e);s&&s.scrollIntoView&&s.scrollIntoView({behavior:"smooth",block:"start"})}function Fe({md:e,idPrefix:s="guide"}){const a=c.useMemo(()=>je(e),[e]),t=we(a),r={idPrefix:s,section:0};let i=0;for(;i<a.length&&(a[i].type==="heading"&&a[i].level===1||a[i].type==="callout");)i+=1;const l=t.length>2?c.createElement("nav",{key:"toc",className:"bg-toc","aria-label":"Sommaire"},c.createElement("div",{className:"bg-toc-title"},"Sommaire"),c.createElement("ol",{className:"bg-toc-list"},t.map((o,d)=>c.createElement("li",{key:d,className:o.level===3?"bg-toc-sub":void 0},c.createElement("button",{type:"button",className:"bg-toc-link",onClick:()=>Oe(`${s}-s${d}`)},L(o.text,`toc-${d}`)))))):null;return c.createElement("div",{className:"bg-doc"},E(a.slice(0,i),r,"a"),l,E(a.slice(i),r,"b"))}function Ue({guide:e,accent:s="#0f172a",initialTab:a}){const t=((e==null?void 0:e.tabs)||[]).filter(u=>u&&typeof u.md=="string"&&u.md.trim()),[r,i]=c.useState(()=>{var u;return t.some(m=>m.id===a)?a:(u=t[0])==null?void 0:u.id}),l=c.useRef(null),o=t.find(u=>u.id===r)||t[0];if(!o)return null;const d=u=>{const m=u.target&&u.target.closest?u.target.closest("a[href]"):null,g=m?Te(m.getAttribute("href"),t):null;if(!g)return;u.preventDefault(),i(g);const y=l.current;y&&y.scrollIntoView&&y.scrollIntoView({behavior:"smooth",block:"start"})};return c.createElement("div",{className:"bg-guide",ref:l},e.intro?c.createElement("p",{className:"bg-intro"},L(e.intro,"intro")):null,c.createElement("div",{className:"bg-subtabs",role:"tablist","aria-label":"Guide"},t.map(u=>{const m=u.id===o.id;return c.createElement("button",{key:u.id,type:"button",role:"tab",id:`guide-tab-${u.id}`,"aria-selected":m,"aria-controls":`guide-panel-${u.id}`,className:m?"bg-subtab bg-subtab-on":"bg-subtab",style:m?{background:s,borderColor:s}:void 0,onClick:()=>i(u.id)},u.label)})),c.createElement("section",{className:"bg-panel",role:"tabpanel",id:`guide-panel-${o.id}`,"aria-labelledby":`guide-tab-${o.id}`,onClick:d},c.createElement(Fe,{key:o.id,md:o.md,idPrefix:`guide-${o.id}`})))}const Ne=`# Synthèse : SOSUITES au 11/12, en une page

:::alerte Mise à jour le 11/12 d'après les décisions d'Alexandre. Rien n'est payé ni lancé par cette page.
L'ancienne synthèse du 27/11 (séries du jour en VO anglaise, comptes tous en anglais, Valmont) est dépassée : elle est repliée en bas. Le détail : [Comptes réseaux](#onglet-comptes), [Liens et suivi](#onglet-liens), [Pub payante](#onglet-pub).
:::

## L'essentiel

1. **Des micro-séries verticales d'une minute** (12 clips de 5 s), en français et en anglais, « Créé avec l'IA ».
2. **Un seul compte par langue sur chaque réseau** : Instagram, TikTok, Facebook, YouTube et X, soit 10 comptes, avec leur kit (noms, bios, liens suivis, bannières).
3. **Un épisode par jour à 9 h 30.** Un jour test : un nouvel épisode 1, en alternance BLUE BLOOD → LOUIS → originale. Un jour suite : l'épisode suivant de la meilleure série qui a plu.
4. **Le test** : 5 € de pub Meta en français + 5 € en anglais pendant 24 h sur chaque épisode 1. Les séries qui plaisent continuent ; la pub monte par paliers de 10, 50 puis 150 €, chacun sur ton oui.
5. **Sur sosuites.com** : les épisodes 1 à 4 gratuits, le mur au 5, « Préviens-moi » pour l'épisode suivant. Dans « Mes séries », les clients écrivent leur propre série.

---

## Le slogan proposé

| Anglais | Français |
|---|---|
| Love. Lies. Revenge. One minute at a time. | Amour. Secrets. Vengeance. Une minute par épisode. |

À valider par Alexandre · ce slogan est déjà sur les bannières et dans les bios du kit des 10 comptes (11/12). Il dit ce que vit le spectateur, pas ce que fait la machine. D'autres possibles : « Every episode ends on a twist. », « Short dramas you can't stop watching. ».

---

## Les univers et les premières séries

| Univers | Ce que c'est | En public |
|---|---|---|
| BLUE BLOOD | les familles riches de la Riviera | **nom interne, jamais écrit en public** : la série se présente par son titre |
| LOUIS | la cour de Louis XIV | « Histoire inspirée de faits réels. » (« Inspired by real events. ») |
| Originales | chaque fois une nouvelle idée, d'après les tendances du jour | le titre seul |

| Épisode 1 à 9 h 30 | Série (français / anglais) | Univers | Adresse courte (à créer) |
|---|---|---|---|
| vendredi 12/12 | « Fais-la signer » / « Make Her Sign » | BLUE BLOOD | \`sosuites.com/signer\` · \`sosuites.com/sign\` |
| samedi 13/12 | « La Gouvernante du roi » / « The King's Governess » | LOUIS | \`sosuites.com/gouvernante\` · \`sosuites.com/governess\` |
| dimanche 14/12 | « Maman drague pour moi » / « Mom's Texting My Crush » | originale | \`sosuites.com/maman\` · \`sosuites.com/mom\` |

Le nom de chaque pub de test : « SOS · TEST · <série> · ép1 · <AAAA-MM-JJ> · <fr|en> », par exemple « SOS · TEST · fais-la-signer · ép1 · 2026-12-12 · fr ».

---

## La fin de chaque épisode : la carte B

- La dernière image reste à l'écran, « ÉPISODE 2 » se tape, puis un doigt tape le bouton jaune « + S'abonner » (« + Follow » en anglais), « pour ne pas le rater ».
- Sur le site, le bouton devient « Préviens-moi » (« Notify me »), « l'épisode 2 arrive bientôt ».
- « SOSUITES▍ » et « Créé avec l'IA. » restent en haut à gauche. Ni question, ni « Bande-annonce », ni demande de like, de commentaire ou de partage.
- Les légendes disent la même chose : « Épisode 2 : abonne-toi pour ne pas le rater. », puis l'adresse de la série sur le site (onglet [Liens et suivi](#onglet-liens)).

---

## Les mots

- **À employer** : épisode, série, « Créé avec l'IA », « Préviens-moi », « abonne-toi pour ne pas le rater », « Histoire inspirée de faits réels » (LOUIS).
- **À ne jamais employer** : « saison » (on dit « 20 épisodes », puis 40…), « BLUE BLOOD » en public, « commente », « like », « partage », « si on atteint… », la promesse d'une date pour l'épisode suivant.

---

## Ce qui reste à décider

1. À valider par Alexandre · **Le slogan** ci-dessus.
2. À valider par Alexandre · **Les adresses anglaises** (\`/sign\`, \`/governess\`, \`/mom\`) et **la ligne facultative sous le bouton de la carte B** (onglet [Liens et suivi](#onglet-liens)).
3. À valider par Alexandre · **Les liens de bio** : l'accueil du site (le kit des 10 comptes), ou \`/cesoir\` et \`/today\`, qui mènent au dernier épisode sorti une fois branchées par le site.
4. À valider par Alexandre · **Les derniers visuels de novembre** (post épinglé, couverture verticale, signature e-mail, aperçu de lien du site) portent encore « Écris la suite▍ » : à refaire avec le slogan une fois validé. Les bannières YouTube et X et les couvertures Facebook sont déjà refaites (kit du 11/12).

---

## L'ancienne synthèse du 27/11 (dépassée)

Gardée pour mémoire. Ses mentions « À valider » de l'époque sont devenues « à valider au 27/11 » : elles n'attendent plus rien.

:::details Ancienne synthèse du 27/11 · dépassée (27/11)
# Synthèse : toute l'analyse en une page

:::alerte Mise à jour le 27/11 au matin. Rien n'est payé ni lancé par cette page.
Ce qui n'est pas encore décidé porte la mention « à valider au 27/11 ». Le détail est dans les deux autres onglets : [Comptes réseaux](#onglet-comptes) et [Pub payante](#onglet-pub).
:::

## L'essentiel

1. **Le marché : les États-Unis d'abord, avec ≈ 70 % du budget de pub, et un couloir français dès le premier jour, avec ≈ 30 %.** à valider au 27/11 · décision 1.
2. **La langue : les séries du jour en VO anglaise ; le catalogue français reste en VO française.** à valider au 27/11 · décisions 1 et 2.
3. **La nuit du 27/11 en VO française a échoué deux fois.** Les deux causes sont corrigées, ou en essai. La série de vendredi a été tournée en VO anglaise.
4. **Les lèvres : aucun moteur de lip sync n'est encore prêt.** La VO sous-titrée est le défaut, en ligne depuis ce matin.
5. **La pub : pas un euro avant trois choses.** Le lot 2 en ligne, des prix en dollars pour les Américains, la mention IA sur chaque pub. à valider au 27/11 · décisions 6 et 10.

---

## 1. Le marché et la langue

L'argent de la micro-série parle anglais : environ 12 fois plus que le français. Mais en France, la pub coûte 2,3 fois moins cher, et presque personne ne tourne en français. D'où deux couloirs, chacun avec ses campagnes et son budget : les États-Unis en anglais ; la France, la Belgique et la Suisse romande en français.

| Ce qu'on compare | Anglais | Français | Source |
|---|---|---|---|
| Part des achats hors Chine, 2026 | ≈ 42 % | ≈ 3 à 3,5 % | estimation à partir de DataEye, Omdia, Sensor Tower |
| Prix des 1 000 vues chez Meta | 16,08 $ (États-Unis) | 6,95 $ (France) | Lebesgue, 2026 |
| Séries déjà sur le marché | ≈ 290 000 ; 61 à 75 % des nouveautés faites par IA | quelques centaines tournées en français (estimation) | TMTPost, Media Partners Asia, Europe Business News |
| Ce que veut le public | aux États-Unis, pour un contenu étranger : 41 % préfèrent les sous-titres, 17 % le doublage | 74 % des Français préfèrent la VF | YouGov, Ifop |
| Coût d'un payeur, cas moyen (hypothèse) | ≈ 57 $ | ≈ 25 $ | calcul, \`marche.md\` § 10 |

**Pourquoi pas « voix françaises par défaut, doublage anglais ».** Une série jouée dans la langue du public bat la version doublée : 8 à 12 % de payeurs contre 3 à 5 %, et une pub 2,5 fois plus rentable (Diandian, 2026). Le français par défaut mettrait la version doublée sur le marché 12 fois plus gros. Il ne gagnerait que si SOSUITES prenait 12 fois plus de parts en français qu'en anglais, même avec un lip sync parfait.

**L'alerte avant de dépenser.** Le premier jour, un payeur rapporte ≈ 8 € (hypothèse). La règle de la mission coupe une série quand un payeur coûte plus de ≈ 12 €. Tant que nos vrais chiffres ne battent pas les références d'environ 4 fois aux États-Unis et de 2 fois en France, le moteur coupera presque tout. L'étude propose de juger plutôt à 7 jours, sur la série entière (décision 4, plus bas).

Les mots : « S1 » à « S4 » sont les quatre premières semaines de pub réelle. Détail : onglet [Pub payante](#onglet-pub), parties « 1. La recommandation » et « 2. Le plan de pub semaine par semaine ». Les preuves sont dans \`marche.md\`.

---

## 2. Ce que ça change pour les séries

- **Les séries du jour : VO anglaise, 7 nuits sur 7**, tant que la règle de bascule n'a pas parlé. On garde la possibilité de tourner une nuit en français : elle servira à la bascule et aux retournages. à valider au 27/11 · décision 1.
- **Le catalogue français reste en VO française** : « Le Contrat Valmont », « Code Minuit » et « Sang d'hiver ». Tu as décidé le 27/11 à 0 h que « Code Minuit » et « Sang d'hiver » se finissent en français ; le chantier de leurs épisodes 2 à 5 est en cours. Ces séries portent le couloir français : « Le Contrat Valmont » est proposé pour la première campagne en France, puis « Code Minuit ».
- **Ces séries ne passent pas sur les comptes anglais** : une voix française sur un compte anglais fait perdre la portée. Un compte français à part se décide au bilan du mois. Détail : onglet [Comptes réseaux](#onglet-comptes).
- **Les retournages** : chaque semaine, à partir du bilan de S2 et si le couloir français tient, la meilleure série anglaise est tournée une deuxième fois en VO française, avec le même scénario traduit et les mêmes personnages. Coût : ≈ 7 $ de vidéo, 15 à 20 $ tout compris. On a ainsi des lèvres natives dans les deux langues, sans lip sync. à valider au 27/11 · décision 2.
- **La règle de bascule** : si le couloir français fait au moins 30 % mieux que l'anglais deux semaines de suite, on passe à 2 séries du jour sur 7 en VO française, puis à 3. Le critère : le coût d'un payeur, rapporté à ce qu'il rapporte en 7 jours. Il faut au moins 20 payeurs ou 300 € dépensés par couloir : le premier verdict tombe à la fin de S4.

---

## 3. La nuit du 27/11 : ce qui s'est passé

| Heure | Ce qui s'est passé | Où on en est |
|---|---|---|
| 3 h 59 | La nuit en VO française échoue à l'étape des fiches visuelles. Ces fiches sont écrites en anglais pour le studio, et le contrôle exigeait le nom anglais du lieu : « Lisbon, the Alfama ». Le modèle l'a écrit en français, trois fois de suite. | Corrigé depuis, sur une branche. Un vrai essai à blanc (≈ 1 $) est en cours, avant toute nuit en français. |
| 4 h 16 | Retour à l'anglais, déployé à 4 h 15. La nuit est relancée. | Fait. |
| 4 h 23 | 2e échec, au radar. Le radar tire des grands titres du jour des émotions et des ressorts de récit, et refuse tout nom propre repris d'un titre. Le mot « Une », en majuscule dans un titre, a été pris pour un nom propre. | Corrigé et en ligne. |
| 5 h 34 | Le tournage part : « The Lease of the Reflection » (« Le Bail du Reflet »), en VO anglaise, surnaturel sombre, dans l'Alfama. | Sortie à 18 h. Le départ tardif rend la sortie serrée : elle est surveillée. |

**Ce qu'on en retient**
- La nuit en français n'avait été essayée qu'en simulation. Or l'erreur des fiches ne pouvait se voir qu'avec le vrai modèle. D'où le vrai essai à blanc avant toute nuit en français.
- Le repli sur l'anglais a marché : le tournage est parti dans la nuit.
- La série de vendredi est en VO anglaise : la question des posts d'une série française sur les comptes anglais ne se pose pas pour elle.

---

## 4. Les lèvres (lip sync)

**Aujourd'hui.** Pour les visiteurs français, espagnols et portugais, la VO sous-titrée est le défaut ; le doublage reste au choix dans le lecteur. C'est ta décision du 26/11. Elle est en ligne depuis la livraison du 27/11, vers 5 h. Elle reste le défaut tant que tu n'as pas validé les lèvres à l'œil.

**Aucun moteur n'est encore prêt.** Les essais portent sur 4 répliques françaises de « The Silence Room » (épisode 4). Le prix est donné pour une série, soit environ 44 clips où l'on voit la bouche de celui qui parle.

| Moteur | Résultat | Prix par série |
|---|---|---|
| MuseTalk 1.5 | éliminé : la bouche bouge à peine, la peau est cireuse | ≈ 0,9 à 1,8 $ |
| LatentSync 1.6, 1er essai | le meilleur des modèles libres ; mais la bouche reste ouverte dans certains silences, elle est plus floue, et son détecteur de visage est interdit en usage commercial | 9,0 $ |
| LatentSync corrigé, 2e essai | 3 répliques sur 4 passent les 6 critères, et la licence est réglée ; mais un visage déformé au début d'un plan de profil, et une bouche moins ouverte (50 à 72 % de la VO) | ≈ 1,9 $ |
| LatentSync, 3e essai | en cours, sur ton accord du 27/11 | à mesurer |
| Kling | essai en cours, avec ta clé fal.ai | ≈ 3,1 $ (prix lu le 26/11) |

**Comment on choisira.** Si Kling passe tout, on prend Kling. Sinon, LatentSync, s'il passe sur les 10 répliques françaises de l'épisode 4. Si les deux passent, tu choisis à l'œil ; à qualité égale, on prend Kling. Et toujours, le dernier critère : toi, sur téléphone, tu ne vois pas la différence avec la VO.

**Ce que dit l'étude.** Pas de lip sync par défaut, ni en français ni en anglais. On ne l'achète que pour la version anglaise d'une série française qui atteint au moins 80 % de l'efficacité de la VO anglaise, au test de 48 h vers les États-Unis (40 €, en S3). à valider au 27/11 · décision 9.

---

## 5. Ce que tu as déjà décidé

- **26/11** : la VO sous-titrée par défaut, le doublage au choix.
- **27/11, 0 h** : « Code Minuit » et « Sang d'hiver » se finissent en VO française. La pub payante aura sa propre section dans le hub, avec un menu produit (SOSUITES présélectionné).
- **27/11, au matin** :
  - les conditions passent sous **droit suisse** ;
  - **aucune TVA affichée** ;
  - **aucun représentant dans l'UE** ;
  - oui au vrai essai en VO française (≈ 1 $) et au 3e essai LatentSync ; ta clé fal.ai est posée pour l'essai Kling ;
  - le lot 2 se construit dès maintenant, en parallèle. Il ne passe en ligne qu'après ta validation du lot 1.

---

## 6. Ce qui reste à décider

**La langue des prochaines séries du jour.** Pour samedi, tu as écrit « français avec anglais lipsync », puis demandé si l'anglais vaut mieux. Ma recommandation : l'anglais, comme l'étude, d'autant qu'aucun lip sync n'est prêt. Sans réponse de ta part, la nuit reste en anglais. à valider au 27/11.

**Les 10 décisions de l'étude.** Détail : onglet [Pub payante](#onglet-pub), partie « Ce que j'attends de toi ».

1. à valider au 27/11 · **La recommandation** : l'anglais par défaut pour les séries du jour ; le couloir français en VO française à 15 € par jour dès S1.
2. à valider au 27/11 · **Les retournages en VO française** : un par semaine à partir du bilan de S2, à 15 à 20 $ l'un.
3. à valider au 27/11 · **Les plafonds** : 45 € par jour, puis 90 € ; 1 800 € pour le mois 1 ; 500 € de limite chez Meta.
4. à valider au 27/11 · **Les seuils ajoutés** : au moins 1 000 vues et 24 h de diffusion avant de juger une créa ; la coupe jugée à 7 jours sur la série, en semi-automatique.
5. à valider au 27/11 · **La devise EUR** pour les trois comptes de pub.
6. à valider au 27/11 · **Les prix en dollars pour les Américains** : Adaptive Pricing, un réglage de ton compte Stripe.
7. à valider au 27/11 · **Les deux règles d'Europe** : rien vers TikTok et Google depuis l'Europe tant que le bandeau de cookies ne les nomme pas ; un refus dans le bandeau bloque aussi un visiteur des États-Unis.
8. à valider au 27/11 · **Les premières séries payantes** : « The Silence Room » aux États-Unis, « Le Contrat Valmont » en France. Les 5 répliques muettes de « The Silence Room » ont été refaites le 27/11 au matin.
9. à valider au 27/11 · **Le test de 48 h** (VO française sous-titrée vers les États-Unis, 40 €) en S3.
10. à valider au 27/11 · **Le calendrier** : les comptes et les vérifications tout de suite, le premier euro au plus tôt le 4 janvier 2027.

---

## 7. Le plan, dans l'ordre

Pas de dates ici : seulement l'ordre des étapes.

1. **La mise en ligne du jour** : les épisodes 5 à 8 verrouillés dès la sortie et l'épisode 9 en « + », la page de série nettoyée, une carte de promo par réseau, et les textes légaux de WinHealth Group SA sous droit suisse.
2. **La sortie de 18 h** : « The Lease of the Reflection », en VO anglaise, épisodes 5 à 8 verrouillés.
3. **Le catalogue français** : les épisodes 2 à 5 de « Code Minuit » et de « Sang d'hiver ». Le but : 4 séries complètes, avec la même structure que « The Silence Room ».
4. **La mini-admin et le lot L1** : la série à la demande et la mini-admin (lot 1). Tu les essaies, puis tu valides le lot 1.
5. **L'autonomie de la production** : le regard, la réparation et la musique tournent dans le code, sur Modal, sans le PC ni Claude Code. Tu les pilotes dans la mini-admin.
6. **Le lot L2** : la vague 3 (rendez-vous, créateurs, mesures, moteurs de recherche) et la fiabilité de la nuit.
7. **Le lot 2, avant toute pub** : la provenance des visiteurs, le revenu net, les événements envoyés aux régies et les mesures des réseaux. Il se construit dès maintenant ; il passe en ligne après ta validation du lot 1.
8. **Le lot 3, la pub payante** : la section « Pub payante » du hub, pour plusieurs produits, SOSUITES présélectionné. Le moteur tourne d'abord en simulation, puis en semi-automatique, avec un clic de validation chaque soir, sous les plafonds.
9. **Les applis iOS et Android** : soumises avec l'achat intégré allumé.

---

## Sources

- **L'étude de stratégie du 27/11** (\`strategie.md\`), reprise en entier dans l'onglet [Pub payante](#onglet-pub) : parties 1, 2 et 4, et « Ce que j'attends de toi ».
- **Le volet marché et langue** (\`marche.md\`) : parties 0, 1, 3, 5, 6, 8 et 10, avec toutes ses sources.
- **Le guide des comptes** : onglet [Comptes réseaux](#onglet-comptes).
- **Les essais de lip sync** : \`lipsync-pilote/verdict.md\` (1er essai) et \`lipsync-pilote/verdict-2.md\` (LatentSync corrigé).
- **Le journal de la production** (\`REPRISE.md\`), du 26/11 au 27/11 à 9 h 35 : la nuit, les livraisons et tes réponses.
- **Les plans** : \`catalogue/plan.md\` (catalogue), \`apres-sortie/plan-construction.md\` (lots L1 et L2), le plan de A à Z du 24/11 (lots 1, 2 et 3, applis).
:::
`,Re=`# Les 10 comptes SOSUITES : un par réseau et par langue

:::alerte Mis à jour le 11/12. Un seul compte par langue sur chaque réseau : 5 réseaux, 10 comptes.
Les noms, les bios, les liens et les bannières sont ceux du kit des 10 comptes publié pour Alexandre le 11/12, repris tels quels : il n'y a qu'une version. Le guide du 26/11 (tous les comptes en anglais, lien de bio vers \`/room\`) est dépassé : il est replié tout en bas, pour mémoire. Les adresses courtes, les \`src\` et les textes de chaque épisode sont dans l'onglet [Liens et suivi](#onglet-liens). Cette page ne change rien sur les comptes : c'est toi qui colles les textes.
:::

---

## Le tableau des 10 comptes

| Réseau | Langue | Identifiant | Nom affiché | Lien de bio suivi | Publication automatique |
|---|---|---|---|---|---|
| Instagram | FR | @sosuites_com | SOSUITES · Micro-séries | \`https://sosuites.com/?src=ig-fr-bio\` | Branché : le site publie déjà sur ce compte historique |
| Instagram | EN | @sosuites (l'ancien compte Lab, renommé) | SOSUITES · Micro-dramas | \`https://sosuites.com/?src=ig-en-bio&lang=en\` | À brancher |
| TikTok | FR | @sosuites | SOSUITES · Micro-séries | pas de lien avant 1 000 abonnés | En brouillon jusqu'à l'audit de TikTok |
| TikTok | EN | @sosuites.com | SOSUITES · Micro-dramas | pas de lien avant 1 000 abonnés | À brancher, puis en brouillon jusqu'à l'audit |
| Facebook | FR | la page SOSUITES (reliée à Instagram @sosuites_com) | inchangé | \`https://sosuites.com/?src=fb-fr\` | Branché : compte historique |
| Facebook | EN | la page @sosuites.com (reliée à Instagram @sosuites) | inchangé | \`https://sosuites.com/?src=fb-en&lang=en\` | À brancher |
| YouTube | FR | la chaîne « Sosuites » | inchangé | \`https://sosuites.com/?src=yt-fr-bio\` | Branché : compte historique |
| YouTube | EN | @sosuites_com (https://www.youtube.com/@sosuites_com) | inchangé | \`https://sosuites.com/?src=yt-en-bio&lang=en\` | À brancher |
| X | FR | @sosuites (tu as écrit « @osuistes » : à confirmer) | SOSUITES · Micro-séries | \`https://sosuites.com/?src=x-fr\` | Par Buffer : compte à y ajouter |
| X | EN | @sosuites_com | SOSUITES · Micro-dramas | \`https://sosuites.com/?src=x-en&lang=en\` | Par Buffer : compte à y ajouter |

- **Les identifiants ne changent pas.** Instagram ne laisse changer le nom affiché que 2 fois en 14 jours, TikTok une fois tous les 7 jours : tape-le une fois pour toutes. Les pages Facebook et les chaînes YouTube gardent leur nom.
- **Chaque lien est suivi** : son \`src\` dit quel compte a envoyé le visiteur (convention dans l'onglet [Liens et suivi](#onglet-liens)). Les liens anglais portent \`&lang=en\`, pour ouvrir le site en anglais.

**Ce qui ne change pas, sur les 10 comptes :**
- **« Créé avec l'IA »** sur chaque vidéo : l'étiquette du réseau (TikTok : Plus d'options → Contenu généré par l'IA ; Instagram : Paramètres avancés → Étiquette IA ; YouTube : « Contenu modifié ou synthétique » → Oui), et « Créé avec l'IA. » (« Made with AI. ») à la fin de chaque légende. Sur X, c'est écrit dans le texte.
- **Une seule langue par compte** : voix, sous-titres, légende et hashtags dans la langue du compte.
- **Le pays reste la Suisse**, jamais de VPN ni de faux pays.
- **Jamais le mot « saison »**, jamais « BLUE BLOOD » en public (c'est un nom interne), jamais « commente », « like » ou « partage ».

---

## Les bios, prêtes à copier

Les limites : Instagram 150 signes, TikTok 80, X 160, la présentation d'une page Facebook 101, la description d'une chaîne YouTube 1 000. Le slogan est une proposition (onglet [Synthèse](#onglet-synthese)). La photo de profil est la même partout ; les bannières YouTube et X et les couvertures Facebook, en français et en anglais, sont dans l'onglet « Logo & assets ».

### Instagram

Où : sur le téléphone, Profil → Modifier le profil.

**Instagram · FR** · @sosuites_com · bio, 129 signes sur 150
\`\`\`
Amour. Secrets. Vengeance. 🎬
Une micro-série d'une minute, chaque jour à 9 h 30.
Les épisodes en entier 👇
Fiction créée avec l'IA
\`\`\`
Avec : nom \`SOSUITES · Micro-séries\` ; lien \`https://sosuites.com/?src=ig-fr-bio\`, titre \`Les épisodes en entier\`.

**Instagram · EN** · @sosuites · bio, 90 signes sur 150
\`\`\`
Love. Lies. Revenge. 🎬
A one-minute drama, every day.
Full episodes 👇
Fiction made with AI
\`\`\`
Avec : nom \`SOSUITES · Micro-dramas\` ; lien \`https://sosuites.com/?src=ig-en-bio&lang=en\`, titre \`Full episodes\`.

### TikTok

Où : sur le téléphone, Profil → Modifier le profil.

**TikTok · FR** · @sosuites · bio, 66 signes sur 80
\`\`\`
Amour, secrets, vengeance 🎬 1 épisode/jour à 9h30 · Créé avec l'IA
\`\`\`
Avec : nom \`SOSUITES · Micro-séries\` ; pas de lien : TikTok ne l'ouvre qu'à 1 000 abonnés (ou en compte Entreprise) ; ce jour-là, \`https://sosuites.com/?src=tt-fr-bio\`.

**TikTok · EN** · @sosuites.com · bio, 54 signes sur 80
\`\`\`
Love, lies, revenge 🎬 New episode daily · Made with AI
\`\`\`
Avec : nom \`SOSUITES · Micro-dramas\` ; pas de lien : TikTok ne l'ouvre qu'à 1 000 abonnés (ou en compte Entreprise) ; ce jour-là, \`https://sosuites.com/?src=tt-en-bio&lang=en\`.

### Facebook

Où : sur l'ordinateur, la Page → Modifier (couverture, présentation, site web).

**Facebook · FR** · la page SOSUITES · présentation, 84 signes sur 101
\`\`\`
Amour. Secrets. Vengeance. Une micro-série d'une minute chaque jour. Créé avec l'IA.
\`\`\`
Avec : lien \`https://sosuites.com/?src=fb-fr\`.

**Facebook · EN** · la page @sosuites.com · présentation, 64 signes sur 101
\`\`\`
Love. Lies. Revenge. A one-minute drama every day. Made with AI.
\`\`\`
Avec : lien \`https://sosuites.com/?src=fb-en&lang=en\`.

### YouTube

Où : sur l'ordinateur, YouTube Studio → Personnalisation (bannière, description, liens), puis Publier.

**YouTube · FR** · la chaîne « Sosuites » · description, 534 signes sur 1000
\`\`\`
Amour. Secrets. Vengeance. Une minute par épisode.

SOSUITES fait des micro-séries qu'on ne lâche plus : un héritier forcé d'épouser la fille de l'ennemi, la gouvernante d'un roi au secret mortel, une mère qui drague en cachette la collègue de son fils… Chaque épisode dure une minute et finit sur un rebondissement.

Un nouvel épisode chaque jour à 9 h 30. Les séries que vous regardez le plus ont leur suite en premier.

Les séries en entier sur sosuites.com

Fiction créée avec l'IA. Certaines séries sont inspirées de faits réels.
\`\`\`
Avec : lien \`https://sosuites.com/?src=yt-fr-bio\`, titre \`Les épisodes en entier\`.

**YouTube · EN** · @sosuites_com · description, 462 signes sur 1000
\`\`\`
Love. Lies. Revenge. One minute at a time.

SOSUITES makes bingeable micro-dramas: an heir who must marry his family's enemy, a royal governess with a deadly secret, a mom who secretly texts her son's crush… Every episode lasts one minute and ends on a twist.

New episode every day at 9:30 am (Paris time). The stories you watch the most get their next episode first.

Full series on sosuites.com

Fiction made with AI. Some series are inspired by real history.
\`\`\`
Avec : lien \`https://sosuites.com/?src=yt-en-bio&lang=en\`, titre \`Full episodes\`.

### X

Où : sur l'ordinateur ou le téléphone, Profil → Modifier le profil.

**X · FR** · @sosuites · bio, 110 signes sur 160
\`\`\`
Amour. Secrets. Vengeance. Une minute par épisode, une nouvelle chaque jour à 9 h 30. Fiction créée avec l'IA.
\`\`\`
Avec : nom \`SOSUITES · Micro-séries\` ; lien \`https://sosuites.com/?src=x-fr\`.

**X · EN** · @sosuites_com · bio, 89 signes sur 160
\`\`\`
Love. Lies. Revenge. One minute at a time. A new episode every day. Fiction made with AI.
\`\`\`
Avec : nom \`SOSUITES · Micro-dramas\` ; lien \`https://sosuites.com/?src=x-en&lang=en\`.

---

## Les liens de bio : l'accueil, ou le dernier épisode

- **Le kit envoie sur l'accueil du site**, avec le \`src\` du compte (et \`&lang=en\` en anglais). L'accueil garde la campagne de la visite : le clip regardé ensuite est compté sous ce \`src\`.
- **L'autre choix** : les deux adresses que le site a faites pour les bios, \`sosuites.com/cesoir\` (français) et \`sosuites.com/today\` (anglais). Elles mènent toujours au dernier épisode sorti dans leur langue, et gardent le \`src\` donné. Mais elles suivent encore le registre des sorties de 18 h et des pubs du site, que les épisodes du labo ne remplissent pas : le 11/12, \`/today\` menait à une ancienne série de nuit, à l'épisode 3. Il faudrait que la conversation du site les branche sur les séries du labo.
- À valider par Alexandre · garder l'accueil (le kit), ou passer à \`/cesoir\` et \`/today\` une fois branchées.

---

## La publication automatique, compte par compte

| Compte | Aujourd'hui | Ce qu'il manque |
|---|---|---|
| Instagram FR, Facebook FR, YouTube FR | Le site publie déjà sur ces comptes officiels historiques | Les épisodes du labo y partiront par le chantier « publication automatique » (un post par épisode) |
| TikTok FR | Le site envoie un brouillon ; tu le publies dans l'appli | L'audit de l'appli SOSUITES par TikTok, pour publier sans brouillon |
| Instagram EN, Facebook EN, YouTube EN | Rien : tu publies à la main | Le chantier « publication automatique », puis la connexion unique avec toi |
| TikTok EN | Rien : tu publies à la main | Le même chantier, puis en brouillon jusqu'à l'audit |
| X FR et EN | Rien : tu publies à la main | Buffer, codé dans la conversation Maximum : y ajouter @sosuites et @sosuites_com |

---

## Tes gestes, dans l'ordre

1. Instagram FR et EN : le nom, la bio et le lien (titre compris).
2. TikTok FR et EN : le nom et la bio ; le lien le jour où TikTok l'ouvre.
3. Facebook FR et EN : la présentation, le site web et la couverture de chaque page.
4. YouTube FR et EN : la description, le lien et la bannière de chaque chaîne.
5. X FR et EN : le nom, la bio, le site web et la bannière ; confirmer l'identifiant français (@sosuites).
6. Chaque matin à 9 h 30 : l'épisode et ses textes (onglet [Liens et suivi](#onglet-liens)), puis les deux pubs de test de 5 € avec leur nom exact.

---

## Sources

- **Le kit des 10 comptes** du 11/12 (\`kit-comptes/gen.py\` : \`RESEAUX\`, \`DESC_FR\`, \`DESC_EN\`) : les noms, les bios, les descriptions, les présentations et les liens de cette page, à l'identique.
- **Le site** (dépôt sosuites, lu le 11/12) : \`audience.py\` (la forme des \`src\`), \`shortlinks.py\` (\`BIO = {"en": "today", "fr": "cesoir"}\`) et la section « §LIENS DE BIO » d'\`app.py\` ; vérifié en lecture seule le 11/12 : \`/today\` et \`/cesoir\` renvoient vers une ancienne série, à l'épisode 3.
- **Les décisions d'Alexandre** : \`PLAN-MACHINE-QUOTIDIENNE.md\`, parties du 11/12 ; le tableau de bord du 11/12.

---

## L'ancien guide du 26/11 (dépassé)

Gardé pour mémoire : tous les comptes en anglais, le lien de bio vers « The Silence Room » (\`/room\`), Valmont en exemple. Rien de ce qui est replié ici ne s'applique plus.

:::details Ancien guide du 26/11, mis à jour le 27/11 · dépassé (26/11)
# Régler les comptes SOSUITES pour publier en anglais

:::alerte Mis à jour le 27/11 d'après l'étude de stratégie
Là où le guide du 26/11 et l'étude de stratégie du 27/11 divergent, l'étude l'emporte. Ce qui change :
- **Le lien de bio mène à « The Silence Room »** (\`sosuites.com/room\`), et non plus à Valmont : avec la VO sous-titrée par défaut, Valmont parle français. Vérifié le 27/11 à 0 h 53 sur le serveur du site : \`/room\` existe, il renvoie à l'épisode 3 (clip 4) et garde \`src\` et \`lang\` dans l'adresse.
- **Les séries en VO française ne passent pas sur ces comptes** (« Le Contrat Valmont », « Code Minuit », « Sang d'hiver ») : une voix française sur un compte anglais fait perdre la portée. Elles vivent dans le couloir payant français (onglet « Pub payante »).
- **Un compte français à part se décide au bilan du mois**, si le couloir français gagne.
- Les modèles de légende (partie 7) prennent encore Valmont comme exemple : garde la forme, change la série.
:::

Guide du 26/11/2026 pour Instagram @sosuites_com, TikTok @sosuites, YouTube « Sosuites » et X @sosuites.
Je n'ai rien créé ni modifié sur les comptes : tout est à faire par toi, dans l'ordre de la liste de contrôle (partie 10).
Les noms de menus sont en anglais, puisque la première étape est de passer les applis en anglais. Ils peuvent changer un peu d'une version de l'appli à l'autre : si tu ne trouves pas un libellé exact, cherche le plus proche.

---

## L'essentiel en 7 points

1. **Garde les 4 comptes.** Avec 0 abonné, l'algorithme n'a rien à « désapprendre ». Les noms @sosuites sont déjà à toi et les comptes sont déjà branchés au site. Et un compte neuf ne serait pas plus « américain » : créé depuis Genève, il serait suisse lui aussi.
2. **C'est la langue de la vidéo qui décide qui la voit** : la voix, les sous-titres, le texte à l'écran et la légende, puis la réaction des premiers spectateurs. La langue de l'appli et le pays du compte pèsent peu. TikTok l'écrit lui-même : la langue et le pays « reçoivent un poids plus faible » que le reste, et le nombre d'abonnés n'est « pas un facteur direct ».
3. **Le pays reste la Suisse partout, c'est très bien ainsi.** Ne mets jamais de faux pays et n'utilise pas de VPN pour « faire américain » : ça brouille les signaux et ça peut rendre le compte suspect.
4. **Une seule langue par compte : l'anglais.** Voix anglaises (jamais la version française sous-titrée en anglais), légende, hashtags et texte à l'écran en anglais. Les anciens posts en français, s'il y en a, sont à archiver ou à passer en privé (c'est réversible).
   - Les séries en VO française ne passent donc pas sur ces comptes : une voix française sur un compte anglais fait perdre la portée. Elles vivent dans le couloir payant français.
   - Un compte français à part se décide au bilan du mois, si le couloir français gagne.
5. **Active l'étiquette IA sur chaque vidéo** (TikTok, Instagram, YouTube ; sur X, écris-le dans le texte). YouTube et TikTok disent qu'elle ne réduit pas la portée. Ne pas la mettre expose à une étiquette posée d'office et à des sanctions.
6. **Heure : 18 h à Genève = 12 h à New York = 9 h à Los Angeles.** C'est déjà l'heure de la sortie sur le site. Un deuxième créneau, programmé vers 1 h du matin à Genève (19 h à New York), vise le pic du soir américain.
7. **Le lien de bio mène à « The Silence Room » :** \`sosuites.com/room?src=…&lang=en\` sur les 4 comptes, plutôt que celui de Valmont : avec la VO sous-titrée par défaut, Valmont parle français.

---

## 1. Ce qui se change, ce qui ne se change pas

| Réseau | Langue de l'appli | Pays visible | Peut-on le changer ? | Que faire |
|---|---|---|---|---|
| TikTok | oui, sur chaque téléphone | « Account region », fixée à la création d'après la carte SIM et la connexion internet | Non, sauf vrai déménagement (procédure de TikTok, parfois possible une seule fois) | Laisser la Suisse |
| Instagram | oui, sur chaque téléphone | « Account based in », dans « About this account », calculé par Meta | Non | Rien |
| X | oui | « Account based in » (d'après la connexion) et un champ « Country » | Le champ Country oui, l'affichage « based in » non | Laisser la Suisse ; voir les tendances américaines par Explore (partie 6) |
| YouTube | oui | « Country of residence » de la chaîne | Oui, mais il doit être vrai : il sert au programme partenaire (revenus, impôts) | Laisser la Suisse (pays éligible) |

Concrètement, un spectateur américain verra parfois « Account based in Switzerland ». Ce n'est pas un problème : un studio genevois qui fait des séries en anglais, c'est une histoire à raconter, pas un défaut. Le vrai problème serait l'inverse, par exemple une bio qui dit « New York » et un compte affiché « based in Switzerland ».

**Ce que la Suisse change vraiment :**
- **Revenus YouTube** : le programme partenaire est ouvert en Suisse, donc le pays « Switzerland » convient.
- **Revenus TikTok** (Creator Rewards) : aucune liste de 2026 ne cite la Suisse, donc ne compte pas dessus. Ce n'est de toute façon pas le but : le but, c'est d'envoyer du monde sur sosuites.com.
- **Publicité payante** : on peut cibler les États-Unis depuis un compte suisse (Meta, TikTok). C'est une dépense, donc à décider plus tard. Le plan est dans l'onglet « Pub payante » : rien n'est créé ni payé.

---

## 2. Garder les comptes ou en créer de neufs ?

| | Garder les comptes actuels | Créer des comptes neufs « US » |
|---|---|---|
| Pour | • Les bons noms (@sosuites, @sosuites_com) sont à toi : un compte neuf devrait en prendre un autre.<br>• Les comptes sont branchés au site : publication automatique sur Instagram et la page Facebook, brouillons TikTok, chaîne YouTube, X. Tout serait à rebrancher.<br>• 0 abonné : aucune audience française ne tire l'algorithme du mauvais côté.<br>• TikTok dit que la langue et le pays du compte pèsent peu face au contenu. | • Départ propre, réglages en anglais dès le premier jour.<br>• Sur TikTok seulement, une « région » américaine, mais à une condition : que le compte soit créé et utilisé depuis les États-Unis (carte SIM et connexion américaines). |
| Contre | • TikTok : la région reste la Suisse. Des guides (non officiels) disent que les tout premiers spectateurs testés peuvent être plus européens.<br>• Les anciens posts en français sont à masquer.<br>• L'interface est en français, mais ça se change en deux minutes. | • Depuis Genève, un compte neuf est suisse lui aussi : on ne gagne rien.<br>• Pour faire « américain », il faudrait un VPN : connexions qui changent, compte qui paraît suspect, et ça contredit ce que dit le site (un studio à Genève).<br>• Perte des noms et des branchements, et peut-être un nouvel examen de l'appli TikTok. |

**Verdict : garde les 4 comptes et règle-les en anglais.**
Une seule exception possible, plus tard, sur TikTok. Après 30 vidéos en anglais, regarde d'où viennent les spectateurs (TikTok Studio > Analytics > Viewers). Si les États-Unis restent sous 15 % environ et que la Suisse et la France dominent, ouvre un deuxième compte TikTok, mais tenu par une vraie personne aux États-Unis, jamais par VPN. Ce seuil de 15 % est un repère que je propose, pas une règle publiée par TikTok.

**Un compte français à part ?** Pas maintenant. Il se décide au bilan du mois, si le couloir français gagne (étude du 27/11). D'ici là, les séries en VO française restent hors de ces 4 comptes.

---

## 3. Instagram @sosuites_com

**À ne pas toucher : le type de compte (professionnel) et la page Facebook reliée.** La publication automatique du site passe par eux.

1. **Langue de l'appli.** Profil > ☰ > Settings and activity > Language and translations > App language > English.
   - Sur iPhone, Instagram peut t'envoyer vers Réglages > Apps > Instagram > Langue.
   - C'est un réglage par téléphone : refais-le sur chaque appareil.
2. **Nom** (le champ « Name », celui que la recherche lit) : \`SOSUITES | AI Micro-Dramas\`. Profil > Edit profile > Name.
   - Instagram ne permet de changer le nom que 2 fois en 14 jours : tape-le une fois pour toutes.
3. **Catégorie.** Edit profile > Category > **Entertainment Website** (ou « Video Creator »). Pour l'afficher : Edit profile > Profile display > Display category label. Ça sert surtout à l'affichage.
4. **Bio** (150 signes au plus) : le texte est dans la partie 7.
5. **Lien.** Edit profile > Links > Add external link.
   - URL : \`https://sosuites.com/room?src=ig_bio&lang=en\`
   - Titre : \`Watch the rest, free\`
   - Pourquoi \`/room\` et plus \`/valmont\` : « The Silence Room » est en VO anglaise ; avec la VO sous-titrée par défaut, Valmont parle français.
   - Vérifié le 27/11 à 0 h 53 sur le serveur du site : \`/room\` existe ; il renvoie à l'épisode 3 (clip 4) et garde \`src=ig_bio\` et \`lang=en\` dans l'adresse.
   - \`sosuites.com/today\` ne répond toujours pas (page introuvable, revérifié le 27/11 à 0 h 53). L'étude retient \`/room\` pour la bio.
6. **Anciens posts en français.** Sur chaque post : ··· > Archive. C'est réversible : Profil > ☰ > Archive.
7. **À chaque Reel :**
   - voix anglaise et sous-titres anglais incrustés dans l'image ;
   - légende en anglais (modèle dans la partie 7) et **5 hashtags au plus** : c'est la limite d'Instagram depuis décembre 2025 ;
   - **étiquette IA** : sur l'écran de publication, More options (ou Advanced settings) > **Add AI label** > activé ;
   - pas de lieu ajouté.
8. **Épingler** l'épisode 1 en haut du profil : ··· > Pin to your profile (3 posts au plus).
9. **Après chaque Reel**, partage-le en Story avec un sondage sur l'histoire (« Would you warn him? Yes / No »).
10. **Pas besoin pour SOSUITES :**
    - Le nouveau label de profil « AI-generated profile » (août 2026) sert aux comptes dont le personnage principal est une personne inventée par IA (les « influenceurs IA »). Un studio qui publie des séries n'est pas dans ce cas. L'étiquette sur chaque Reel suffit.
    - La « traduction de la voix par Meta AI » (doublage automatique) : pas maintenant. Une seule langue par compte d'abord.
11. **Si l'option « Series » apparaît sur ton profil** (Instagram la teste depuis juin 2026 avec quelques créateurs), range chaque série dedans, épisode par épisode.

---

## 4. TikTok @sosuites

1. **Langue de l'appli.** Profil > ☰ > Settings and privacy > Language > App language > English.
2. **Région** : Settings and privacy > Account > Account information > Account region. Regarde seulement : elle doit indiquer la Suisse. Ne la change pas, et pas de VPN.
3. **Nom** : \`SOSUITES | AI Micro-Dramas\` (30 signes au plus). Edit profile > Name. TikTok ne permet de changer le nom qu'une fois tous les 7 jours.
4. **Bio** (80 signes au plus) : le texte est dans la partie 7.
5. **Lien en bio.** Edit profile > Website : \`https://sosuites.com/room?src=tiktok_bio&lang=en\`.
   - **Si le champ « Website » n'apparaît pas**, c'est que TikTok le réserve aux comptes de plus de 1 000 abonnés ou aux comptes Entreprise. Dans ce cas, passe en compte Entreprise : Settings and privacy > Account > Switch to Business Account, catégorie **Media & Entertainment** (ou « Entertainment », selon la liste).
   - Ce que ça coûte : un compte Entreprise n'a que la musique « commerciale » de TikTok. Ce n'est pas gênant, puisque SOSUITES met sa propre musique.
   - Juste après le changement, vérifie qu'un brouillon envoyé par le site arrive encore dans ta boîte TikTok.
6. **Anciennes vidéos en français** : sur chaque vidéo, ··· > Privacy settings > Who can watch this video > **Only you**.
7. **À chaque vidéo.** Le site l'envoie en brouillon, et c'est toi qui la finis dans l'appli : c'est là que se font les réglages ci-dessous.
   - Légende en anglais avec les mots que les gens cherchent (« short drama », « contract », « wedding »…) et 3 à 5 hashtags.
   - **More options > AI-generated content : activé.** Tant que l'appli SOSUITES n'est pas validée par TikTok, le site ne peut pas le cocher pour toi.
   - **More options > Disclose post content > Your brand : activé** quand la vidéo pousse vers le site (tu fais la promotion de ta propre entreprise : c'est la règle de TikTok).
   - Allow comments : activé. Pas de lieu ajouté.
   - Couverture : une image avec un visage et le texte de l'accroche.
   - Si l'option existe : ··· > **Add to playlist**, une playlist par série en VO anglaise (par exemple « The Silence Room »).
8. **Épingler** l'épisode 1 : ··· > Pin (3 vidéos au plus).
9. **Bon à savoir** : TikTok a lancé en janvier 2026 PineDrama, une appli réservée aux micro-séries, aux États-Unis et au Brésil. Ça montre que la demande américaine est là. Rien n'indique pour l'instant qu'un studio indépendant puisse y publier ; il n'y a rien à régler.

---

## 5. YouTube « Sosuites »

Tout se fait dans **YouTube Studio**, sur ordinateur (studio.youtube.com).

1. **Langue de Studio** : avatar en haut à droite > Language > English.
2. **Settings > Channel > Basic info.**
   - Country of residence : **Switzerland** (c'est vrai, et c'est ce qui compte pour les revenus).
   - Keywords : \`micro drama, short drama, mini drama, AI series, AI short film, vertical drama, romance drama, web series, SOSUITES\`.
3. **Settings > Channel > Advanced settings > Audience** : « No, set this channel as not made for kids ». Sinon, les commentaires sont coupés.
4. **Settings > Upload defaults.**
   - Advanced settings : Category **Entertainment** ; Video language **English** ; Title and description language **English** ; Caption certification « This content has never aired on television in the U.S. » ; commentaires ouverts.
   - Tags : \`short drama, micro drama, AI series\`.
   - Attention : ces réglages valent pour ce que tu envoies toi-même depuis Studio. Les Shorts envoyés par le site ont leurs propres réglages (voir la fin de la partie 8).
5. **Customization > Profile.**
   - Name : \`SOSUITES\` (2 changements en 14 jours au plus).
   - Handle : vérifie que c'est \`@sosuites\`.
   - Description : le texte est dans la partie 7.
   - Links > Add link : titre \`Watch the rest, free\`, adresse \`https://sosuites.com/room?src=yt_bio&lang=en\`. Le premier lien s'affiche en haut de la chaîne.
   - Contact : une adresse générique de SOSUITES, jamais ton adresse personnelle.
6. **Customization > Home tab** : mets l'épisode 1 en vidéo pour les visiteurs non abonnés, et ajoute une rangée par série.
7. **Content > Playlists > New playlist** : une playlist par série en VO anglaise (par exemple « The Silence Room, all episodes »), dans l'ordre des épisodes.
8. **À chaque Short :**
   - Titre en anglais, avec l'accroche et le nom de la série (100 signes au plus).
   - **AI use** (anciennement « Altered content ») : **Yes**. Le site le coche déjà pour ses envois. Depuis mai 2026, l'étiquette s'affiche sur l'image des Shorts, et YouTube la pose lui-même s'il détecte une IA réaliste non déclarée. Elle ne change ni les recommandations ni les revenus.
   - **Liens** : un lien dans la description d'un Short n'est pas cliquable (c'est voulu par YouTube depuis 2023). Le lien utile est celui de la chaîne (point 5). Si le champ **Related video** apparaît, mets-y la playlist ou l'épisode suivant.
   - **Sous-titres FR / ES / PT** : Studio > Subtitles > la vidéo > Add language. Ajoute les fichiers de sous-titres et traduis aussi le titre et la description. C'est le bon endroit pour les autres langues : la vidéo reste anglaise et touche en plus ces spectateurs.
9. **Anciennes vidéos en français** : Content > Visibility > **Private** (ou Unlisted).

---

## 6. X @sosuites

1. **Langue** : Settings and privacy > Accessibility, display, and languages > Languages > Display language > English. Dans Additional languages, ajoute English.
2. **Pays** : Settings and privacy > Your account > Account information > Country : laisse **Switzerland**. Le changer ne modifie de toute façon pas « Account based in », qui suit la connexion.
3. **Voir ce qui marche aux États-Unis** : onglet Explore > ⚙ > décoche « Show content in this location » > Explore locations > **United States**. Ça change seulement les tendances que tu vois, pas ce que voient les autres.
4. **Profil** (Edit profile).
   - Name : \`SOSUITES | AI Micro-Dramas\`.
   - Bio : le texte est dans la partie 7.
   - Location : \`Geneva, Switzerland\` ou vide. Jamais une ville américaine.
   - Website : \`https://sosuites.com/room?src=x_bio&lang=en\`.
5. **Épingler** l'épisode 1 : ··· > Pin to your profile.
6. **À chaque post :**
   - vidéo envoyée directement sur X (pas un lien YouTube) et texte en anglais ;
   - « AI-generated » écrit dans le texte. X n'a pas de case générale : sa seule règle obligatoire vise les vidéos de guerre ;
   - un hashtag au plus.
   - Les liens : X dit ne plus les pénaliser depuis 2025, mais un lien posé seul part peu. Mets un vrai texte et la vidéo, et le lien en réponse (c'est déjà ce que fait le site).
7. **X Premium** (abonnement payant, qui donne plus de visibilité aux réponses) : c'est une dépense, pas maintenant.

---

## 7. Textes prêts à coller

Les textes sont en anglais. Les noms de séries et les accroches sont à adapter pour chaque série.

Les modèles de légende et de titre ci-dessous ont été écrits avec l'exemple de Valmont, avant l'étude du 27/11. Valmont est en VO française : il ne passe plus sur ces comptes. Garde la forme (l'accroche, la série et l'épisode, « link in bio », la question, « AI-generated », les hashtags) et mets une série en VO anglaise.

**Bio Instagram** (118 signes sur 150) :
\`\`\`
AI micro-dramas 🎬 New episodes every day
First episodes free, no app needed
You write what happens next ✍️
👇 Watch now
\`\`\`

**Bio TikTok** (68 signes sur 80) :
\`\`\`
AI micro-dramas 🎬 New episodes daily
You write what happens next ✍️👇
\`\`\`

**Bio X** (137 signes sur 160) :
\`\`\`
AI micro-dramas made in Geneva 🇨🇭 New episodes every day, the first ones free, no app needed. On SOSUITES, you write what happens next. 🎬
\`\`\`

**Description de la chaîne YouTube** (421 signes) :
\`\`\`
SOSUITES makes AI-generated micro-dramas: short vertical series in English, one twist per episode, a new episode every day.
Start a series here, then watch the rest free on sosuites.com, no app needed. And on SOSUITES, you write what happens next.

Subtitles: French, Spanish, Portuguese.
Everything you see and hear is made with AI (images, voices, music).
SOSUITES is an independent studio based in Geneva, Switzerland.
\`\`\`

**Légende d'un épisode, Instagram** (modèle) :
\`\`\`
She saw the bride-to-be slip something into the glass. Nobody believes the waitress. 🥂

The Valmont Contract · Episode 1
▶ The rest of episode 3 is free, no app needed: link in bio

Would you have warned him? 👇
AI-generated · On SOSUITES, you write what happens next.
#microdrama #shortdrama #romance #aifilm #sosuites
\`\`\`

**Sur TikTok**, la même légende, mais sans l'adresse du site dans le texte : seulement « link in bio ». Hashtags : \`#microdrama #shortdrama #minidrama #romance #aifilm\`.

**Titre d'un Short YouTube** (83 signes sur 100) :
\`\`\`
She saw what the bride put in the glass 🥂 | The Valmont Contract, Ep. 1 #shortdrama
\`\`\`

**Post X** : la vidéo et le texte suivant ; le lien part en réponse.
\`\`\`
She saw the bride-to-be slip something into the glass. Nobody believes the waitress. 🥂 The Valmont Contract, episode 1. (AI-generated) #microdrama
\`\`\`

**Hashtags.** Inutile d'en mettre plus que ce qui suit : les #fyp, #viral et #foryou ne servent à rien.
- Le socle : \`#microdrama #shortdrama #minidrama #aifilm #sosuites\`.
- Plus un hashtag de genre selon la série : \`#romance\`, \`#revenge\`, \`#thriller\`, \`#betrayal\`.

---

## 8. Un compte neuf à 0 abonné : la méthode

### Le rythme
- **TikTok** : 1 à 2 vidéos par jour (l'épisode à 18 h, une scène choc programmée vers 1 h du matin). Pas plus de 3 par jour les premières semaines.
- **Instagram** : 1 Reel par jour, et une Story par jour.
- **YouTube Shorts** : 1 à 2 par jour.
- **X** : la vidéo du jour, plus 2 ou 3 messages courts (une question sur l'épisode, une coulisse, des réponses).
- **Ne juge pas avant 30 vidéos, ou 30 jours, par réseau.** Au début, quelques centaines de vues par vidéo, c'est normal.

### Les 60 premières minutes après un post
- Reste disponible. Réponds à chaque commentaire dans l'heure, si possible par une question (ça relance la conversation).
- Épingle ton propre commentaire : « Episode 2 is on our profile 👆 » ou « Part 2 tomorrow, 12 PM ET ».
- Sur Instagram, partage le Reel en Story avec un sondage.
- **Ne supprime pas une vidéo qui démarre mal** et ne la republie pas à l'identique. TikTok et YouTube relancent souvent une vidéo plusieurs jours après.

### Les interactions : 15 minutes par jour, depuis les comptes SOSUITES
- Commente, avec de vraies phrases et pas seulement des émojis, une dizaine de vidéos de comptes américains de micro-séries, de films IA ou de romance, de préférence juste avant de publier.
- Réponds de façon drôle ou juste sous les vidéos des gros comptes de micro-dramas : ça amène des visites sur ton profil.
- Abonne-toi à quelques comptes de la niche. Jamais de « je m'abonne puis je me désabonne ».

### Ce qui marche pour les micro-séries en 2026
- **Un épisode = une scène, 60 à 90 secondes, un rebondissement, et une fin en suspens.** C'est le modèle de ReelShort, de DramaBox et de PineDrama.
- **Les 2 premières secondes** : on démarre dans le conflit (une réplique, un geste). Jamais un logo ni un carton titre. Un texte à l'écran, en anglais, résume l'enjeu (« She knows what's in the glass. »).
- **Sous-titres anglais incrustés** (beaucoup regardent sans le son), assez gros, hors du bas de l'écran et du côté droit, où sont les boutons.
- **Numérote les épisodes** (« Ep. 1 », « Part 2 »), fais une playlist par série et épingle l'épisode 1.
- **La « scène choc »** de 20 à 40 secondes, prise dans un épisode plus loin, attire vers la série. Elle marche mieux qu'une bande-annonce faite de plans montés.
- **Le « Previously on… »** : un résumé de 30 secondes, pour ceux qui arrivent en cours de série.
- **Une question sur l'histoire** à la fin de la légende (« Would you have warned him? ») : c'est elle qui fait commenter.
- **Les genres qui marchent aux États-Unis** : romance avec un secret (mariage par contrat, identité cachée, milliardaire), vengeance, trahison. Le Contrat Valmont colle bien, mais il est en VO française : il passe dans le couloir payant français, pas sur ces comptes.
- **La durée** : jusqu'à 3 minutes, un Reel peut être recommandé et un Short reste un Short. Plus court, plus de gens vont au bout.

### Ce qui tue la portée
1. **Le logo d'un autre réseau** (le filigrane TikTok sur un Reel ou un Short). Publie toujours la vidéo propre du site, réseau par réseau.
2. **Le recyclage** : la même vidéo deux fois sur le même réseau, ou des dizaines de vidéos presque identiques. Instagram retire des recommandations, pour jusqu'à 30 jours, les comptes qui publient surtout du contenu « pas original ». YouTube coupe les revenus des chaînes « répétitives ». Une même vidéo sur 4 réseaux différents, elle, ne pose pas de problème.
3. **Les liens au mauvais endroit.** Un lien ne se clique que dans la bio (Instagram, TikTok), dans les liens de la chaîne (YouTube) ou dans un post X accompagné d'un vrai texte. Pas d'adresse dans la légende TikTok, ni dans la vidéo.
4. **Le mélange des langues** : une voix française, une légende française ou des hashtags français (#serie, #ia) sur ces comptes anglais. C'est pour cela que les séries en VO française n'y passent pas.
5. **Trop de hashtags**, ou des hashtags hors sujet. Instagram bloque au-delà de 5.
6. **Les comportements de robot** : VPN, plusieurs téléphones ou pays connectés en même temps, achat d'abonnés ou de vues, groupes d'entraide (« like pour like »), abonnements puis désabonnements en masse.
7. **Supprimer puis republier** une vidéo qui ne marche pas.
8. **Une IA réaliste non déclarée** : l'étiquette est posée d'office, et sur YouTube des oublis répétés exposent à des sanctions.
9. **De la musique qui n'est pas à toi.** La musique de SOSUITES ne pose pas de problème.

**Côté site (signalé à l'équipe)** : les légendes que le site publie tout seul pour les bandes-annonces des séries sont encore en français (« Généré par IA », #serie #ia #courtmetrage), et les Shorts qu'il envoie portent des tags français sans langue déclarée. À passer en anglais avant de rallumer la publication automatique sur ces comptes.

---

## 9. Heures de publication

| Genève | New York | Los Angeles | À quoi ça sert |
|---|---|---|---|
| **18 h** | **12 h** | 9 h | Sortie sur le site. C'est le créneau principal : très bon pour Instagram, correct ailleurs |
| **1 h (nuit)** | **19 h** | 16 h | Le pic du soir sur la côte Est (TikTok, Reels, Shorts) : à programmer |
| 3 h (nuit) | 21 h | 18 h | Le soir de la côte Ouest : en option |

- **Les dates à surveiller** : du 14 au 27 mars 2027, et du 31 octobre au 6 novembre 2027, New York n'a que 5 heures de retard sur Genève (18 h à Genève = 13 h à New York). Le reste de l'année, c'est 6 heures.
- **Programmer les publications :**
  - Instagram : sur l'écran de publication, More options > Schedule.
  - YouTube : Studio > Visibility > Schedule.
  - X : sur ordinateur, l'icône calendrier quand tu écris le post.
  - TikTok : TikTok Studio sur ordinateur > Upload > Schedule. Pour les brouillons envoyés par le site, si l'appli propose « Schedule », programme 1 h du matin ; sinon, publie à 18 h.
- **Les études ne s'accordent pas** sur les heures (soirée de semaine pour TikTok et les Reels, midi et après-midi pour les Shorts). Au bout de 30 jours, regarde tes propres chiffres : TikTok Studio > Analytics ; Instagram > Professional dashboard ; YouTube Studio > Analytics > Audience.

---

## 10. Liste de contrôle, dans l'ordre

1. Garder les 4 comptes ; ne jamais utiliser de VPN ni de faux pays.
2. Passer chaque appli en anglais, sur chaque téléphone et sur l'ordinateur.
3. Laisser la Suisse partout (YouTube Country of residence, X Country ; la région TikTok ne se touche pas).
4. Archiver ou passer en privé tous les posts en français.
5. Noms : \`SOSUITES | AI Micro-Dramas\` sur Instagram, TikTok et X, \`SOSUITES\` sur YouTube.
6. Coller les bios en anglais et les liens \`sosuites.com/room?src=…&lang=en\` (« The Silence Room », et non plus Valmont).
7. Instagram : catégorie Entertainment Website ; ne toucher ni au type de compte ni à la page Facebook.
8. TikTok : sans champ Website, passer en compte Entreprise (Media & Entertainment), puis vérifier qu'un brouillon du site arrive encore.
9. YouTube : chaîne « not made for kids », Upload defaults en anglais, mots-clés, liens, une playlist par série, sous-titres FR / ES / PT.
10. À chaque vidéo : voix anglaise, sous-titres anglais incrustés, légende anglaise, 3 à 5 hashtags, étiquette IA (et « Your brand » sur TikTok). Jamais une série en VO française.
11. Publier à 18 h à Genève (12 h à New York) ; programmer un deuxième contenu vers 1 h (19 h à New York).
12. Rester 30 à 60 minutes après chaque post : répondre aux commentaires, épingler le commentaire « Part 2 ».
13. 15 minutes d'interactions par jour dans la niche des micro-séries américaines.
14. Jamais la même vidéo deux fois sur un même réseau, ni le logo d'un autre réseau.
15. Après 30 vidéos : regarder le pays des spectateurs sur chaque réseau et décider pour TikTok (partie 2).
16. Au bilan du mois : décider d'un compte français à part, si le couloir français gagne (partie 2).

---

## Sources

Les sources officielles d'abord (TikTok, YouTube, Instagram, et la presse pour les annonces de X). Beaucoup de guides « 2026 » sont des blogs de vendeurs (VPN, outils de liens) : je ne les ai suivis que là où ils s'accordent entre eux, et je l'ai signalé quand un chiffre vient d'eux (le seuil de 15 % de la partie 2 est le mien).

**Officielles**
- TikTok, comment le fil « Pour toi » recommande les vidéos (langue et pays à poids faible, abonnés pas un facteur direct) : https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you
- YouTube Help, déclarer un contenu modifié ou synthétique (« AI use ») : https://support.google.com/youtube/answer/14328491
- YouTube Blog, nouvelles étiquettes IA (27/05/2026) : https://blog.youtube/news-and-events/improving-ai-labels-viewers-creators/
- YouTube Help, réglages de la chaîne (pays de résidence et programme partenaire) : https://support.google.com/youtube/answer/2976814
- YouTube Help, liens non cliquables dans les Shorts : https://support.google.com/youtube/answer/13748639
- Instagram, label « AI-generated profile » : https://creators.instagram.com/blog/ai-generated-profile-label
- Meta, traductions de voix pour les Reels : https://about.fb.com/news/2025/11/instagram-empowers-creators-to-go-global-with-local-voice-translations-and-fonts/

**Presse**
- Instagram limite les hashtags à 5 (19/12/2025) : https://betanews.com/2025/12/19/instagram-puts-a-limit-on-hashtag-usage/ et https://www.businesstoday.in/technology/news/story/no-more-hashtag-stuffing-instagram-limits-hashtag-usage-to-just-5-per-reel-and-post-507444-2025-12-19
- Instagram et les profils IA non déclarés (31/08/2026) : https://techcrunch.com/2026/08/31/instagram-puts-new-limits-on-undisclosed-ai-profiles/
- Meta teste « Series » pour les Reels (juin 2026) : https://www.socialsamosa.com/news-2/meta-episodic-reels-facebook-instagram-11902540
- YouTube coupe les liens dans les Shorts (2023) : https://techcrunch.com/2023/08/10/youtube-is-disabling-links-on-shorts-to-cut-down-on-spam
- X, « About this account » et le pays affiché : https://www.engadget.com/social-media/x-rolls-out-about-this-account-feature-that-displays-a-profiles-country-of-origin-and-more-160617187.html
- X et les liens (plus de pénalité selon X, juillet 2026) : https://ppc.land/x-drops-year-old-link-penalty-musk-tells-zuckerberg-on-platform/
- X, l'étiquette IA obligatoire pour les vidéos de guerre (mars 2026) : https://www.engadget.com/social-media/x-to-require-ai-labels-on-armed-conflict-videos-from-paid-creators-citing-times-of-war-183631400.html
- TikTok lance PineDrama (janvier 2026) : https://www.dexerto.com/tiktok/tiktok-quietly-launches-pinedrama-a-new-app-built-entirely-around-micro-tv-shows-3307106/
- Le curseur « contenu IA » de TikTok côté spectateurs : https://wersm.com/tiktok-will-let-you-choose-how-much-ai-generated-content-you-want-to-see/

**Guides (à prendre avec prudence)**
- La région TikTok et son changement : https://www.lilachbullock.com/how-to-change-tiktok-account-region/ et https://www.genviral.io/blog/how-to-change-tiktok-account-region
- Les vues TikTok qui viennent du mauvais pays : https://www.geelark.com/blog/tiktok-views-wrong-country/
- L'étiquette IA de TikTok : https://kompozy.io/guides/tiktok-ai-disclosure-policy et https://storrito.com/resources/tiktoks-2026-ai-labeling-rules-and-what-they-signal-for-platform-governance/
- Le lien en bio TikTok (1 000 abonnés ou compte Entreprise) : https://linklay.io/blog/tiktok-link-in-bio-complete-guide-2026 et https://streamer.guide/guides/tiktok-business-account
- Les playlists TikTok pour les séries : https://1kreach.com/blog/tiktok-playlists-2026-series-feature-extending-watch-time-small-accounts
- L'algorithme des Reels en 2026 (originalité, filigranes, durée) : https://www.socialpilot.co/blog/instagram-reels-algorithm et https://www.zoomsphere.com/blog/instagram-algorithm-2026-what-actually-gets-reach
- La politique YouTube sur les contenus répétitifs (« inauthentic content ») : https://www.viibeo.com/blog/faceless-youtube-inauthentic-content-policy-2026
- Le format des micro-séries : https://en.wikipedia.org/wiki/Microdrama et https://scenemixer.com/guides/vertical-short-drama-script-format/
- Les heures de publication : https://metricool.com/best-time-to-post-social-networks/ et https://buffer.com/resources/best-time-to-post-social-media/
- Le rythme d'un compte neuf : https://www.socialync.io/blog/tiktok-algorithm-tips-new-accounts-2026 et https://blitzcutai.com/blog/best-posting-schedule-tiktok
- Les pays de TikTok Creator Rewards : https://ttcalculator.net/learn/creator-fund-countries/
:::
`,Ve="# Liens et suivi : chaque clic compté, chaque texte d'accord avec la fin de l'épisode\n\n:::alerte Mis à jour le 11/12. Les règles en 5 lignes.\n- **Chaque lien porte un `src`** qui dit d'où vient le visiteur : `<réseau>-<langue>-bio` pour une bio, `<réseau>-<langue>-<code>-ep<n>` pour un épisode. `meta-fr` et `meta-en` sont réservés à la pub payante.\n- **Chaque série a son adresse courte**, une par langue : `sosuites.com/signer`, `sosuites.com/sign`… Elles sont à créer par la conversation du site.\n- **Là où un lien se clique** (bio, Story, commentaire Facebook, réponse X), on met le lien complet avec son `src`. **Là où il ne se clique pas** (légendes et commentaires d'Instagram, de TikTok et des Shorts), on écrit l'adresse courte en clair, plus « lien en bio ».\n- **La fin de l'épisode et les textes disent la même chose** : sur les réseaux, « Épisode n+1 : abonne-toi pour ne pas le rater » ; sur le site, « Préviens-moi ». Jamais « commente », « like » ni « partage », jamais le mot « saison ».\n- **Tant qu'un épisode n'est pas sur le site et que son adresse n'existe pas**, on n'écrit pas l'adresse : « lien en bio » seulement.\n:::\n\nLes comptes, leurs bios et leurs liens de bio sont dans l'onglet [Comptes réseaux](#onglet-comptes). La pub payante a ses propres liens : onglet [Pub payante](#onglet-pub).\n\n---\n\n## 1. La convention des src\n\n| Où est le lien | Le `src` | Exemples |\n|---|---|---|\n| Lien de bio d'Instagram et de la chaîne YouTube (TikTok : le jour où il ouvre le lien) | `<réseau>-<langue>-bio`, plus `&lang=en` en anglais | `https://sosuites.com/?src=ig-fr-bio`, `https://sosuites.com/?src=yt-en-bio&lang=en` ; plus tard `tt-fr-bio`, `tt-en-bio` |\n| Lien de la page Facebook et du profil X | `<réseau>-<langue>`, plus `&lang=en` en anglais | `https://sosuites.com/?src=fb-fr`, `https://sosuites.com/?src=x-en&lang=en` |\n| Lien cliquable d'un épisode : 1er commentaire Facebook, réponse X, autocollant « Lien » d'une Story Instagram | `<réseau>-<langue>-<code>-ep<n>` | `fb-fr-signer-ep1`, `x-en-gouvernante-ep3`, `ig-fr-maman-ep2` |\n| Adresse tapée à la main (légende, commentaire épinglé) | aucun : le site note `court` tout seul | `sosuites.com/maman` |\n| Pub payante Meta | `meta-fr`, `meta-en` : **réservés à la session Pub payante**, jamais en organique | réglés dans Meta, au niveau de la pub |\n\n- **Réseaux** : `ig` Instagram, `tt` TikTok, `yt` YouTube, `fb` Facebook, `x` X. Jamais `tiktok-…` : pour le site, un `src` qui commence par `tiktok-`, `meta-` ou `google-` est une pub.\n- **Langue** : `fr` ou `en`, celle du compte qui publie.\n- **Code de la série** : un mot par série, le même dans les deux langues : `signer`, `gouvernante`, `maman`.\n- **Épisode** : `ep1`, `ep2`… celui du post qui porte le lien.\n- **Les liens de bio** sont ceux du kit des 10 comptes du 11/12 (onglet [Comptes réseaux](#onglet-comptes)) : l'accueil du site avec le `src` du compte. Si tu as collé `?src=yt-en` sur la chaîne anglaise (tableau de bord du 11/12), remplace-le par le lien du kit, `?src=yt-en-bio&lang=en`.\n\n### Ce que le site accepte, vérifié dans son code (dépôt sosuites, 11/12)\n\n- **La forme.** Minuscules, chiffres, `-` et `_`, 40 signes au plus (`audience.clean_source`). Une majuscule ou un autre signe est retiré ; l'appli jette même un `src` en majuscules. Nos `src` font 6 à 25 signes.\n- **Le compte.** Le site compte par jour, par clip et par `src` : départs, fin de l'épisode, passage à l'épisode suivant, arrivée au mur, paiement. C'est l'entonnoir de la mesure d'audience, lu par le hub. Une série reçoit au plus 40 `src` nouveaux par jour, les suivants vont dans « (autres) » ; avec nos règles, on en est loin (3 par épisode).\n- **L'adresse courte** garde ses paramètres jusqu'au lecteur. Un `src` donné dans l'adresse remplace celui de la destination ; sans `src`, le site écrit `src=court` (vérifié le 11/12 sur `/valmont` et `/room`). Un `ep=3` donné dans l'adresse remplace aussi celui de la destination : `sosuites.com/signer?ep=3&src=…` ouvre l'épisode 3.\n- **Les liens de bio `/cesoir` (français) et `/today` (anglais)** : le `src` donné l'emporte. Sans `src`, le site devine le réseau (`ig_bio`, `tiktok_bio`, `fb_bio`, `x_bio`, `yt_bio`), sinon `bio`.\n- **À corriger sur le site.** Sa liste des `src` « non payants » ne connaît pas encore les nôtres. Or Instagram et Facebook ajoutent un `fbclid` à chaque lien : un visiteur arrivé par `ig-fr-bio` est donc pris pour un visiteur de pub, et la fin de ses épisodes gratuits est celle des pubs. Il faut une seule règle : un `src` qui commence par `ig-`, `tt-`, `yt-`, `fb-` ou `x-`, suivi de `fr` ou `en`, est organique. C'est le point 10 pour la conversation du site.\n\n---\n\n## 2. Une adresse courte par série et par langue\n\n| Série | Univers | Épisode 1 | Adresse française | Adresse anglaise | Code |\n|---|---|---|---|---|---|\n| « Fais-la signer » / « Make Her Sign » | BLUE BLOOD (nom interne, jamais en public) | vendredi 12/12 | `sosuites.com/signer` | `sosuites.com/sign` | `signer` |\n| « La Gouvernante du roi » / « The King's Governess » | LOUIS, « Histoire inspirée de faits réels » | samedi 13/12 | `sosuites.com/gouvernante` | `sosuites.com/governess` | `gouvernante` |\n| « Maman drague pour moi » / « Mom's Texting My Crush » | originale | dimanche 14/12 | `sosuites.com/maman` | `sosuites.com/mom` | `maman` |\n\n**Pourquoi deux adresses par série.** Sur le site, chaque série est importée une fois par langue : la version française et la version anglaise sont deux séries. Une adresse courte mène à une seule page. Ajouter `&lang=en` à l'adresse française changerait seulement la langue des menus, pas la série. Il faut donc un mot anglais pour la série anglaise.\n\n**Comment le site les fait.** Comme `/valmont` et `/room` : un petit fichier par mot sur le Volume (`short_links/<mot>.json`) qui pointe vers une page du site. `/valmont` mène par exemple à l'épisode 3 de Valmont, au clip 4. Les six mots ci-dessus sont libres (vérifié le 11/12 : le site répond « introuvable »). **Ils sont à créer par la conversation du site**, chacun vers le début de sa série (épisode 1, clip 1), le jour où l'épisode est importé. Le site rattrape aussi les fautes de frappe proches d'un mot connu.\n\n**Tant que le mot n'existe pas**, l'adresse ne va pas dans les textes : « lien en bio » seulement.\n\n---\n\n## 3. Ce qui se clique, et où\n\n| Réseau | Le lien se clique | Le lien ne se clique pas |\n|---|---|---|\n| Instagram | les liens de la bio (5 au plus), l'autocollant « Lien » d'une Story | la légende, les commentaires (texte simple). Les liens cliquables dans les légendes ne sont qu'un essai payant de Meta (abonnés Meta Verified / Meta One, nombre limité par mois) : pas pour nous. |\n| TikTok | le lien de la bio, seulement pour un compte Entreprise ou dès 1 000 abonnés | la légende, les commentaires |\n| YouTube Shorts | les liens de la chaîne (sous son nom), la « vidéo associée » d'un Short (vers une vidéo YouTube seulement) | la description et les commentaires d'un Short, depuis le 31/08/2023 |\n| YouTube, vidéo longue | la description, les commentaires | — |\n| Facebook | le texte d'un post, les commentaires | — Mais Meta teste depuis décembre 2025, sur une partie des Pages, une limite de 2 posts avec lien par mois sans Meta Verified ; les liens en commentaire n'y comptent pas. |\n| X | les posts, les réponses | — Un lien posé seul part peu : la vidéo et le texte dans le post, le lien en réponse. |\n\n**La règle qui en découle :**\n1. **Bio** : le lien du kit avec son `src` de bio, posé une fois pour toutes (onglet [Comptes réseaux](#onglet-comptes)).\n2. **Instagram, TikTok, Shorts** : l'adresse courte en clair dans la légende et dans le commentaire épinglé (« Toute la série sur sosuites.com/maman »), plus « lien en bio ». Sur Instagram, la Story du jour porte l'autocollant « Lien » avec le `src` de l'épisode.\n3. **Facebook** : pas d'adresse dans le texte du post (« Toute la série : lien en commentaire. ») ; le lien complet avec son `src` dans le 1er commentaire de la page.\n4. **X** : la vidéo et le texte dans le post, le lien complet avec son `src` en réponse.\n5. **YouTube Shorts** : en « vidéo associée », l'épisode 1 de la série à partir de l'épisode 2.\n\nSources : YouTube, « Sharing links with your audiences » (https://support.google.com/youtube/answer/13748639) ; TechCrunch, « YouTube is disabling links on Shorts » (https://techcrunch.com/2023/08/10/youtube-is-disabling-links-on-shorts-to-cut-down-on-spam) ; PetaPixel, Instagram teste les liens dans les légendes, 16/03/2026 (https://petapixel.com/2026/03/16/instagram-begins-testing-clickable-links-in-post-captions/) ; Meta, liens dans les posts et les Reels avec Meta One (https://www.meta.com/help/subscriptions/1121274400471172/) ; Kontentino, liens cliquables d'Instagram (https://www.kontentino.com/q-and-a/clickable-links-instagram-captions/) ; Buffer, lien de bio TikTok (https://buffer.com/resources/how-to-put-a-link-in-tiktok-bio) ; TechCrunch, limite de liens sur Facebook, 17/12/2025 (https://techcrunch.com/2025/12/17/facebook-is-testing-a-link-posting-limit-for-professional-accounts-and-pages). Recherches faites le 11/12/2026.\n\n**TikTok, une prudence.** Le guide du 26/11 déconseillait d'écrire une adresse dans la légende TikTok. Je n'ai trouvé aucune règle officielle de TikTok contre une adresse écrite en clair. Les modèles ci-dessous la mettent ; l'autre choix est de la garder seulement dans le commentaire épinglé (point à décider, partie 8).\n\n---\n\n## 4. La fin de l'épisode et les textes disent la même chose\n\n| | Ce que montre la carte B (de 57 à 60 s) | Ce que disent les textes |\n|---|---|---|\n| Réseaux, français | la dernière image reste, « ÉPISODE 2 », le bouton jaune « + S'abonner » qu'un doigt tape, « pour ne pas le rater » | « Épisode 2 : abonne-toi pour ne pas le rater. » puis « Toute la série sur sosuites.com/<mot> » |\n| Réseaux, anglais | « EPISODE 2 », « + Follow », « so you don't miss it » | « Episode 2: follow so you don't miss it. » puis « Full series at sosuites.com/<mot> » |\n| Site, français | « 🔔 Préviens-moi », « l'épisode 2 arrive bientôt » | l'adresse courte mène à la série, où le vrai bouton « Préviens-moi » attend sous le lecteur |\n| Site, anglais | « 🔔 Notify me », « episode 2 is coming soon » | même chose |\n\n- **Le geste du réseau d'abord** : sur un réseau, on demande de s'abonner, comme la carte. Le site vient en second, par l'adresse courte, pour voir toute la série dans l'ordre et recevoir « Préviens-moi ».\n- **« SOSUITES▍ » et « Créé avec l'IA. »** sont en haut à gauche pendant tout l'épisode, et « Créé avec l'IA. » finit chaque légende (« Made with AI. » en anglais). Pour LOUIS : « Histoire inspirée de faits réels. » (« Inspired by real events. »).\n- **On ne promet pas « demain »** : l'épisode 2 ne sort que si la série a plu. La carte et les textes disent seulement « pour ne pas le rater ».\n\n**Proposition, sans rien changer au moteur aujourd'hui.** À valider par Alexandre · une petite ligne facultative sous le bouton de la carte B des réseaux, seulement quand l'épisode suivant est déjà sur le site : « ou tout de suite sur sosuites.com/signer » (en anglais : « or right now at sosuites.com/sign »). Elle relierait la carte au site les jours où le site a de l'avance. Sans elle, la carte reste telle quelle et l'adresse vit dans les textes.\n\n---\n\n## 5. Les modèles par épisode\n\nLe format du kit validé : le titre « Série · Épisode n/20 », l'accroche, une question d'avis, 4 hashtags au plus. On y ajoute la ligne de la carte (« Épisode n+1 ») et l'adresse. `{n}` est le numéro de l'épisode, `{n+1}` le suivant, `{mot}` l'adresse courte de la langue, `{code}` le code de la série.\n\n**Instagram · légende (français)**\n```\n{Titre} · Épisode {n}/20\n{accroche, 1 ou 2 lignes}\n{question d'avis}\nÉpisode {n+1} : abonne-toi pour ne pas le rater.\nToute la série sur sosuites.com/{mot} (lien en bio)\nCréé avec l'IA.\n#minidrama #{genre} #{genre} #{thème}\n```\n\n**Instagram · caption (English)**\n```\n{Title} · Episode {n}/20\n{hook, 1 or 2 lines}\n{opinion question}\nEpisode {n+1}: follow so you don't miss it.\nFull series at sosuites.com/{mot} (link in bio)\nMade with AI.\n#minidrama #{genre} #{genre} #{theme}\n```\n\n**Commentaire à épingler (Instagram, TikTok, Shorts)**\n```\n{question ou pique} 👀\nToute la série sur sosuites.com/{mot}\n```\n```\n{question or teaser} 👀\nFull series at sosuites.com/{mot}\n```\n\n**TikTok · légende** : la même chose sur une seule ligne, « {Titre} · Épisode {n}/20 | {accroche} {question} Épisode {n+1} : abonne-toi pour ne pas le rater. Toute la série sur sosuites.com/{mot} (lien en bio) Créé avec l'IA. #… ».\n\n**YouTube Short** : le titre du kit (100 signes au plus) ; la description du kit, avec « Toute la série sur sosuites.com/{mot} (lien sur la chaîne) » sous la ligne de l'épisode suivant ; le commentaire épinglé ci-dessus ; en « vidéo associée », l'épisode 1 (à partir de l'épisode 2).\n\n**Facebook** : le texte de la légende Instagram, où la ligne de l'adresse devient « Toute la série : lien en commentaire. » ; puis le 1er commentaire de la page :\n```\nToute la série : https://sosuites.com/{mot}?src=fb-fr-{code}-ep{n}\n```\n```\nFull series: https://sosuites.com/{mot}?src=fb-en-{code}-ep{n}\n```\n\n**X** : la vidéo et « {accroche} / {Titre} · Épisode {n}/20 / {question} / Épisode {n+1} : abonne-toi pour ne pas le rater. / Créé avec l'IA. #minidrama » (280 signes au plus) ; puis en réponse :\n```\nToute la série : https://sosuites.com/{mot}?src=x-fr-{code}-ep{n}\n```\n\n**Story Instagram** (le Reel partagé en Story) : l'autocollant « Lien », texte « Toute la série » (« Full series »), adresse :\n```\nhttps://sosuites.com/{mot}?src=ig-fr-{code}-ep{n}\n```\n\n**Quand l'épisode suivant est déjà sur le site**, ajoute `ep={n+1}` aux liens cliquables : `https://sosuites.com/{mot}?ep={n+1}&src=fb-fr-{code}-ep{n}` ouvre directement l'épisode suivant.\n\n---\n\n## 6. Les trois premières séries, prêtes à copier\n\nLes textes du kit validé le 11/12, avec les lignes de la carte et de l'adresse ajoutées. Les adresses ne vont dans les textes que le jour où le mot existe et l'épisode est sur le site.\n\n:::details « Fais-la signer » / « Make Her Sign » · BLUE BLOOD (nom interne) · épisode 1 le vendredi 12/12\n| | Français | Anglais |\n|---|---|---|\n| Adresse courte (à créer) | `sosuites.com/signer` | `sosuites.com/sign` |\n| Code de la série dans les src | `signer` | `signer` |\n| Lien du 1er commentaire Facebook | `?src=fb-fr-signer-ep1` | `?src=fb-en-signer-ep1` |\n| Lien de la réponse X | `?src=x-fr-signer-ep1` | `?src=x-en-signer-ep1` |\n| Lien de la Story Instagram | `?src=ig-fr-signer-ep1` | `?src=ig-en-signer-ep1` |\n| Nom de la pub de test (Meta, 5 €, 24 h) | `SOS · TEST · fais-la-signer · ép1 · 2026-12-12 · fr` | `SOS · TEST · fais-la-signer · ép1 · 2026-12-12 · en` |\n\n**En français** (comptes français)\n\nInstagram · légende :\n```\nFais-la signer · Épisode 1/20\nSon père veut la banque de Nina. Le prix : l'épouser sans l'aimer.\nMais ce soir, elle a tout entendu.\nVous lui pardonneriez ?\nÉpisode 2 : abonne-toi pour ne pas le rater.\nToute la série sur sosuites.com/signer (lien en bio)\nCréé avec l'IA.\n#minidrama #romance #drama #mariagearrangé\n```\nInstagram · commentaire à épingler :\n```\nAdam ment à son père… ou à Nina ? 👀\nToute la série sur sosuites.com/signer\n```\nInstagram · Story : autocollant « Lien » :\n```\nhttps://sosuites.com/signer?src=ig-fr-signer-ep1\nToute la série\n```\nTikTok · légende :\n```\nFais-la signer · Épisode 1/20 | Il doit l'épouser pour voler sa banque… et il vient de dire la pire phrase 😳 Vous lui pardonneriez ? Épisode 2 : abonne-toi pour ne pas le rater. Toute la série sur sosuites.com/signer (lien en bio) Créé avec l'IA. #minidrama #romance #drama #mariagearrangé\n```\nTikTok · commentaire à épingler :\n```\nAdam ment… mais à qui ? 👀\nToute la série sur sosuites.com/signer\n```\nYouTube Short · titre :\n```\nFais-la signer · Épisode 1/20 | Il l'épouse pour voler sa banque\n```\nYouTube Short · description :\n```\nSur la Riviera, Adam doit épouser Nina, l'héritière de la banque ennemie, pour la livrer à son père. Mais s'il tombe amoureux, il perd tout.\nÉpisode 2 : abonne-toi pour ne pas le rater.\nToute la série sur sosuites.com/signer (lien sur la chaîne)\nFiction créée avec l'IA.\n#minidrama #romance #drama\n```\nYouTube Short · commentaire à épingler :\n```\nÀ votre avis, Adam ment à qui : à son père ou à Nina ?\nToute la série sur sosuites.com/signer\n```\nFacebook · texte du post :\n```\nFais-la signer · Épisode 1/20\nSon père veut la banque de Nina. Le prix : l'épouser sans l'aimer.\nMais ce soir, elle a tout entendu.\nVous lui pardonneriez ?\nÉpisode 2 : abonne-toi pour ne pas le rater.\nToute la série : lien en commentaire.\nCréé avec l'IA.\n#minidrama #romance #drama #mariagearrangé\n```\nFacebook · 1er commentaire de la page :\n```\nToute la série : https://sosuites.com/signer?src=fb-fr-signer-ep1\n```\nX · post (avec la vidéo) :\n```\nIl doit l'épouser pour voler sa banque… et il vient de dire la pire phrase 😳\nFais-la signer · Épisode 1/20\nVous lui pardonneriez ?\nÉpisode 2 : abonne-toi pour ne pas le rater.\nCréé avec l'IA. #minidrama\n```\nX · réponse au post :\n```\nToute la série : https://sosuites.com/signer?src=x-fr-signer-ep1\n```\n\n**En anglais** (comptes anglais)\n\nInstagram · caption :\n```\nMake Her Sign · Episode 1/20\nHis father wants her bank. The price: marry her without loving her.\nBut tonight, she heard everything.\nWould you forgive him?\nEpisode 2: follow so you don't miss it.\nFull series at sosuites.com/sign (link in bio)\nMade with AI.\n#minidrama #romance #drama #arrangedmarriage\n```\nInstagram · pinned comment :\n```\nAdam is lying to his father… or to Nina? 👀\nFull series at sosuites.com/sign\n```\nInstagram · Story: link sticker :\n```\nhttps://sosuites.com/sign?src=ig-en-signer-ep1\nFull series\n```\nTikTok · caption :\n```\nMake Her Sign · Episode 1/20 | He has to marry her to steal her bank… and he just said the worst thing 😳 Would you forgive him? Episode 2: follow so you don't miss it. Full series at sosuites.com/sign (link in bio) Made with AI. #minidrama #romance #drama #arrangedmarriage\n```\nTikTok · pinned comment :\n```\nAdam is lying… but to whom? 👀\nFull series at sosuites.com/sign\n```\nYouTube Short · title :\n```\nMake Her Sign · Episode 1/20 | He marries her to steal her bank\n```\nYouTube Short · description :\n```\nOn the Riviera, Adam must marry Nina, heiress of the rival bank, and hand it to his father. But if he falls in love, he loses everything.\nEpisode 2: follow so you don't miss it.\nFull series at sosuites.com/sign (link on the channel)\nFiction made with AI.\n#minidrama #romance #drama\n```\nYouTube Short · pinned comment :\n```\nWho do you think Adam is lying to: his father or Nina?\nFull series at sosuites.com/sign\n```\nFacebook · post text :\n```\nMake Her Sign · Episode 1/20\nHis father wants her bank. The price: marry her without loving her.\nBut tonight, she heard everything.\nWould you forgive him?\nEpisode 2: follow so you don't miss it.\nFull series: link in the comments.\nMade with AI.\n#minidrama #romance #drama #arrangedmarriage\n```\nFacebook · first comment from the page :\n```\nFull series: https://sosuites.com/sign?src=fb-en-signer-ep1\n```\nX · post (with the video) :\n```\nHe has to marry her to steal her bank… and he just said the worst thing 😳\nMake Her Sign · Episode 1/20\nWould you forgive him?\nEpisode 2: follow so you don't miss it.\nMade with AI. #minidrama\n```\nX · reply to the post :\n```\nFull series: https://sosuites.com/sign?src=x-en-signer-ep1\n```\n\n:::\n\n:::details « La Gouvernante du roi » / « The King's Governess » · LOUIS · épisode 1 le samedi 13/12\n| | Français | Anglais |\n|---|---|---|\n| Adresse courte (à créer) | `sosuites.com/gouvernante` | `sosuites.com/governess` |\n| Code de la série dans les src | `gouvernante` | `gouvernante` |\n| Lien du 1er commentaire Facebook | `?src=fb-fr-gouvernante-ep1` | `?src=fb-en-gouvernante-ep1` |\n| Lien de la réponse X | `?src=x-fr-gouvernante-ep1` | `?src=x-en-gouvernante-ep1` |\n| Lien de la Story Instagram | `?src=ig-fr-gouvernante-ep1` | `?src=ig-en-gouvernante-ep1` |\n| Nom de la pub de test (Meta, 5 €, 24 h) | `SOS · TEST · la-gouvernante-du-roi · ép1 · 2026-12-13 · fr` | `SOS · TEST · la-gouvernante-du-roi · ép1 · 2026-12-13 · en` |\n\n**En français** (comptes français)\n\nInstagram · légende :\n```\nLa Gouvernante du roi · Épisode 1/20\nChaque nuit, un inconnu masqué rejoint la gouvernante des enfants cachés. Il refuse de dire son nom.\nMais cette nuit, quelqu'un a ouvert la porte.\nVous l'aimeriez sans savoir qui il est ?\nÉpisode 2 : abonne-toi pour ne pas le rater.\nToute la série sur sosuites.com/gouvernante (lien en bio)\nHistoire inspirée de faits réels.\nCréé avec l'IA.\n#minidrama #romance #drama #histoire\n```\nInstagram · commentaire à épingler :\n```\nElle sait tout… ou elle bluffe ? 👀\nToute la série sur sosuites.com/gouvernante\n```\nInstagram · Story : autocollant « Lien » :\n```\nhttps://sosuites.com/gouvernante?src=ig-fr-gouvernante-ep1\nToute la série\n```\nTikTok · légende :\n```\nLa Gouvernante du roi · Épisode 1/20 | Chaque nuit, un inconnu masqué la rejoint… et il refuse de lui dire son nom 😳 Vous l'aimeriez sans savoir qui il est ? Épisode 2 : abonne-toi pour ne pas le rater. Toute la série sur sosuites.com/gouvernante (lien en bio) Histoire inspirée de faits réels. Créé avec l'IA. #minidrama #romance #drama #histoire\n```\nTikTok · commentaire à épingler :\n```\nElle a raison de rester… ou elle devrait fuir ? 👀\nToute la série sur sosuites.com/gouvernante\n```\nYouTube Short · titre :\n```\nLa Gouvernante du roi · Épisode 1/20 | L'inconnu qui refusait de dire son nom\n```\nYouTube Short · description :\n```\nParis, 1670. Chaque nuit, un inconnu masqué rejoint la gouvernante des enfants cachés. Il refuse de dire son nom ; elle l'aime quand même. Cette nuit-là, quelqu'un pousse la porte.\nÉpisode 2 : abonne-toi pour ne pas le rater.\nToute la série sur sosuites.com/gouvernante (lien sur la chaîne)\nHistoire inspirée de faits réels.\nFiction créée avec l'IA.\n#minidrama #romance #drama\n```\nYouTube Short · commentaire à épingler :\n```\nÀ votre avis, l'inconnu masqué l'aime-t-il vraiment ?\nToute la série sur sosuites.com/gouvernante\n```\nFacebook · texte du post :\n```\nLa Gouvernante du roi · Épisode 1/20\nChaque nuit, un inconnu masqué rejoint la gouvernante des enfants cachés. Il refuse de dire son nom.\nMais cette nuit, quelqu'un a ouvert la porte.\nVous l'aimeriez sans savoir qui il est ?\nÉpisode 2 : abonne-toi pour ne pas le rater.\nToute la série : lien en commentaire.\nHistoire inspirée de faits réels.\nCréé avec l'IA.\n#minidrama #romance #drama #histoire\n```\nFacebook · 1er commentaire de la page :\n```\nToute la série : https://sosuites.com/gouvernante?src=fb-fr-gouvernante-ep1\n```\nX · post (avec la vidéo) :\n```\nChaque nuit, un inconnu masqué la rejoint… et il refuse de lui dire son nom 😳\nLa Gouvernante du roi · Épisode 1/20\nVous l'aimeriez sans savoir qui il est ?\nÉpisode 2 : abonne-toi pour ne pas le rater.\nHistoire inspirée de faits réels.\nCréé avec l'IA. #minidrama\n```\nX · réponse au post :\n```\nToute la série : https://sosuites.com/gouvernante?src=x-fr-gouvernante-ep1\n```\n\n**En anglais** (comptes anglais)\n\nInstagram · caption :\n```\nThe King's Governess · Episode 1/20\nEvery night, a masked stranger visits the governess of hidden children. He won't tell her his name.\nBut tonight, someone opened the door.\nCould you love him without knowing who he is?\nEpisode 2: follow so you don't miss it.\nFull series at sosuites.com/governess (link in bio)\nInspired by real events.\nMade with AI.\n#minidrama #romance #drama #history\n```\nInstagram · pinned comment :\n```\nDoes she know everything… or is she bluffing? 👀\nFull series at sosuites.com/governess\n```\nInstagram · Story: link sticker :\n```\nhttps://sosuites.com/governess?src=ig-en-gouvernante-ep1\nFull series\n```\nTikTok · caption :\n```\nThe King's Governess · Episode 1/20 | Every night, a masked stranger comes to her… and he won't tell her his name 😳 Could you love him without knowing who he is? Episode 2: follow so you don't miss it. Full series at sosuites.com/governess (link in bio) Inspired by real events. Made with AI. #minidrama #romance #drama #history\n```\nTikTok · pinned comment :\n```\nShould she stay… or run? 👀\nFull series at sosuites.com/governess\n```\nYouTube Short · title :\n```\nThe King's Governess · Episode 1/20 | The Stranger Who Wouldn't Give His Name\n```\nYouTube Short · description :\n```\nParis, 1670. Every night, a masked stranger visits the governess of hidden children. He won't tell her his name; she loves him anyway. That night, someone opens the door.\nEpisode 2: follow so you don't miss it.\nFull series at sosuites.com/governess (link on the channel)\nInspired by real events.\nFiction made with AI.\n#minidrama #romance #drama\n```\nYouTube Short · pinned comment :\n```\nDo you think the masked stranger really loves her?\nFull series at sosuites.com/governess\n```\nFacebook · post text :\n```\nThe King's Governess · Episode 1/20\nEvery night, a masked stranger visits the governess of hidden children. He won't tell her his name.\nBut tonight, someone opened the door.\nCould you love him without knowing who he is?\nEpisode 2: follow so you don't miss it.\nFull series: link in the comments.\nInspired by real events.\nMade with AI.\n#minidrama #romance #drama #history\n```\nFacebook · first comment from the page :\n```\nFull series: https://sosuites.com/governess?src=fb-en-gouvernante-ep1\n```\nX · post (with the video) :\n```\nEvery night, a masked stranger comes to her… and he won't tell her his name 😳\nThe King's Governess · Episode 1/20\nCould you love him without knowing who he is?\nEpisode 2: follow so you don't miss it.\nInspired by real events.\nMade with AI. #minidrama\n```\nX · reply to the post :\n```\nFull series: https://sosuites.com/governess?src=x-en-gouvernante-ep1\n```\n\n:::\n\n:::details « Maman drague pour moi » / « Mom's Texting My Crush » · originale · épisode 1 le dimanche 14/12\n| | Français | Anglais |\n|---|---|---|\n| Adresse courte (à créer) | `sosuites.com/maman` | `sosuites.com/mom` |\n| Code de la série dans les src | `maman` | `maman` |\n| Lien du 1er commentaire Facebook | `?src=fb-fr-maman-ep1` | `?src=fb-en-maman-ep1` |\n| Lien de la réponse X | `?src=x-fr-maman-ep1` | `?src=x-en-maman-ep1` |\n| Lien de la Story Instagram | `?src=ig-fr-maman-ep1` | `?src=ig-en-maman-ep1` |\n| Nom de la pub de test (Meta, 5 €, 24 h) | `SOS · TEST · maman-drague-pour-moi · ép1 · 2026-12-14 · fr` | `SOS · TEST · maman-drague-pour-moi · ép1 · 2026-12-14 · en` |\n\n**En français** (comptes français)\n\nInstagram · légende :\n```\nMaman drague pour moi · Épisode 1/20\nPendant qu'il dormait, sa mère a pris son téléphone et a écrit à la collègue dont il est fou.\nAu matin : 47 messages.\nVous lui pardonneriez ?\nÉpisode 2 : abonne-toi pour ne pas le rater.\nToute la série sur sosuites.com/maman (lien en bio)\nCréé avec l'IA.\n#minidrama #romance #comedie #maman\n```\nInstagram · commentaire à épingler :\n```\nVous laisseriez votre mère écrire à votre crush ? 👀\nToute la série sur sosuites.com/maman\n```\nInstagram · Story : autocollant « Lien » :\n```\nhttps://sosuites.com/maman?src=ig-fr-maman-ep1\nToute la série\n```\nTikTok · légende :\n```\nMaman drague pour moi · Épisode 1/20 | Pendant qu'il dormait, sa mère a pris son téléphone… et elle a écrit à la collègue dont il est fou 😳 Vous lui pardonneriez ? Épisode 2 : abonne-toi pour ne pas le rater. Toute la série sur sosuites.com/maman (lien en bio) Créé avec l'IA. #minidrama #romance #comedie #maman\n```\nTikTok · commentaire à épingler :\n```\nElle a bien fait… ou elle a dépassé les bornes ? 👀\nToute la série sur sosuites.com/maman\n```\nYouTube Short · titre :\n```\nMaman drague pour moi · Épisode 1/20 | 47 messages en une nuit\n```\nYouTube Short · description :\n```\nPendant que Théo dort, sa mère prend son téléphone et écrit à Jade, la collègue dont il est fou. Jade répond. Au matin, il y a 47 messages, et le dernier engage Théo bien plus qu'il ne l'aurait osé.\nÉpisode 2 : abonne-toi pour ne pas le rater.\nToute la série sur sosuites.com/maman (lien sur la chaîne)\nFiction créée avec l'IA.\n#minidrama #romance #comedie\n```\nYouTube Short · commentaire à épingler :\n```\nÀ votre avis, qui a raison : la mère ou le fils ?\nToute la série sur sosuites.com/maman\n```\nFacebook · texte du post :\n```\nMaman drague pour moi · Épisode 1/20\nPendant qu'il dormait, sa mère a pris son téléphone et a écrit à la collègue dont il est fou.\nAu matin : 47 messages.\nVous lui pardonneriez ?\nÉpisode 2 : abonne-toi pour ne pas le rater.\nToute la série : lien en commentaire.\nCréé avec l'IA.\n#minidrama #romance #comedie #maman\n```\nFacebook · 1er commentaire de la page :\n```\nToute la série : https://sosuites.com/maman?src=fb-fr-maman-ep1\n```\nX · post (avec la vidéo) :\n```\nPendant qu'il dormait, sa mère a pris son téléphone… et elle a écrit à la collègue dont il est fou 😳\nMaman drague pour moi · Épisode 1/20\nVous lui pardonneriez ?\nÉpisode 2 : abonne-toi pour ne pas le rater.\nCréé avec l'IA. #minidrama\n```\nX · réponse au post :\n```\nToute la série : https://sosuites.com/maman?src=x-fr-maman-ep1\n```\n\n**En anglais** (comptes anglais)\n\nInstagram · caption :\n```\nMom's Texting My Crush · Episode 1/20\nWhile he slept, his mom took his phone and texted the coworker he's crazy about.\nBy morning: 47 messages.\nWould you forgive her?\nEpisode 2: follow so you don't miss it.\nFull series at sosuites.com/mom (link in bio)\nMade with AI.\n#minidrama #romance #comedy #mom\n```\nInstagram · pinned comment :\n```\nWould you let your mom text your crush? 👀\nFull series at sosuites.com/mom\n```\nInstagram · Story: link sticker :\n```\nhttps://sosuites.com/mom?src=ig-en-maman-ep1\nFull series\n```\nTikTok · caption :\n```\nMom's Texting My Crush · Episode 1/20 | While he slept, his mom took his phone… and texted the coworker he's crazy about 😳 Would you forgive her? Episode 2: follow so you don't miss it. Full series at sosuites.com/mom (link in bio) Made with AI. #minidrama #romance #comedy #mom\n```\nTikTok · pinned comment :\n```\nDid she do the right thing… or go way too far? 👀\nFull series at sosuites.com/mom\n```\nYouTube Short · title :\n```\nMom's Texting My Crush · Episode 1/20 | 47 Messages in One Night\n```\nYouTube Short · description :\n```\nWhile Theo sleeps, his mom takes his phone and texts Jade, the coworker he's crazy about. Jade texts back. By morning there are 47 messages, and the last one commits Theo to something he'd never have had the nerve to do.\nEpisode 2: follow so you don't miss it.\nFull series at sosuites.com/mom (link on the channel)\nFiction made with AI.\n#minidrama #romance #comedy\n```\nYouTube Short · pinned comment :\n```\nWho's right here: the mom or the son?\nFull series at sosuites.com/mom\n```\nFacebook · post text :\n```\nMom's Texting My Crush · Episode 1/20\nWhile he slept, his mom took his phone and texted the coworker he's crazy about.\nBy morning: 47 messages.\nWould you forgive her?\nEpisode 2: follow so you don't miss it.\nFull series: link in the comments.\nMade with AI.\n#minidrama #romance #comedy #mom\n```\nFacebook · first comment from the page :\n```\nFull series: https://sosuites.com/mom?src=fb-en-maman-ep1\n```\nX · post (with the video) :\n```\nWhile he slept, his mom took his phone… and texted the coworker he's crazy about 😳\nMom's Texting My Crush · Episode 1/20\nWould you forgive her?\nEpisode 2: follow so you don't miss it.\nMade with AI. #minidrama\n```\nX · reply to the post :\n```\nFull series: https://sosuites.com/mom?src=x-en-maman-ep1\n```\n\n:::\n\n---\n\n## 7. Ce que la publication automatique devra écrire\n\nPour le chantier « publication automatique » (comptes anglais à brancher, connexion unique) et pour Buffer (X, codé dans la conversation Maximum). Les mêmes textes que ci-dessus, sans rien inventer :\n\n| Réseau | Le post | Le commentaire ou la réponse que le robot ajoute |\n|---|---|---|\n| Instagram | la légende du modèle, avec l'adresse en clair et « lien en bio » | le commentaire du modèle (question + adresse en clair). L'épingler : à la main tant que le chantier n'a pas vérifié que l'API le permet |\n| Facebook | le texte du modèle, sans adresse (« lien en commentaire ») | `Toute la série : https://sosuites.com/{mot}?src=fb-{langue}-{code}-ep{n}` |\n| YouTube Shorts | le titre et la description du modèle | le commentaire du modèle ; l'épingler à la main tant que le chantier ne l'a pas vérifié |\n| TikTok | un brouillon : la légende se colle dans l'appli tant que l'audit de TikTok n'est pas accordé | le commentaire, à la main |\n| X (Buffer) | le post du modèle, avec la vidéo | la réponse : `Toute la série : https://sosuites.com/{mot}?src=x-{langue}-{code}-ep{n}` |\n\nLe site publie déjà sur ses comptes historiques avec d'autres `src` (`fb` pour la page Facebook, `x` pour la réponse X, `tt_cascade`, `ig_echo`…). Pour les épisodes du labo, le robot prend la convention de cette page.\n\n---\n\n## 8. Points à décider\n\n1. À valider par Alexandre · **Les adresses anglaises** : `/sign`, `/governess`, `/mom` (courtes), ou des mots plus longs et plus sûrs (`/makehersign`, `/kingsgoverness`, `/momtexting`).\n2. À valider par Alexandre · **La ligne facultative sous le bouton de la carte B** (« ou tout de suite sur sosuites.com/<mot> », seulement quand l'épisode suivant est déjà sur le site).\n3. À valider par Alexandre · **L'adresse dans la légende TikTok**, ou seulement dans le commentaire épinglé (prudence du guide du 26/11, sans règle officielle trouvée).\n4. À valider par Alexandre · **Les liens de bio** : l'accueil du site (le kit du 11/12), ou `/cesoir` et `/today`, qui mènent au dernier épisode sorti dans la langue, une fois branchées sur les séries du labo par le site.\n\n---\n\n## 9. Ce que la conversation du site doit faire\n\nÉcrit aussi dans `test-concepts/a-faire/pour-sosuites-3d-10-12-soir.md`, point 10.\n1. **Créer les six adresses courtes**, chacune vers l'épisode 1, clip 1 de sa série, le jour de son import : `/signer` et `/sign`, `/gouvernante` et `/governess`, `/maman` et `/mom`.\n2. **Reconnaître nos `src` comme organiques** : une règle `^(ig|tt|yt|fb|x)-(fr|en)(-|$)` dans la liste des `src` non payants du lecteur (`bandeauLecteur.ts`, `SRC_NON_PAYANTE`), et le réseau de chacun dans le tri (`tri.reseau_de_src` : `ig`, `tt` → tiktok, `yt` → youtube, `x`, et `fb` à ajouter).\n3. **Si Alexandre choisit `/cesoir` et `/today` pour les bios, les brancher sur les séries du labo** : aujourd'hui, elles suivent le registre des sorties de 18 h et des pubs, que les épisodes importés ne remplissent pas. Le 11/12, `/today` menait encore à une ancienne série de nuit, à l'épisode 3. En attendant, les bios mènent à l'accueil (kit du 11/12) : l'accueil doit garder le `src` de la visite jusqu'au lecteur (c'est le cas aujourd'hui).\n4. **Ne jamais réécrire un `src` donné** dans une adresse courte ou un lien de bio (c'est déjà la règle du site).\n",Be=`# Stratégie de pub et de langue SOSUITES

:::alerte Rien n'est créé ni payé : premier euro au plus tôt le 4 janvier 2027, après tes décisions
Les comptes, les pubs et les dépenses restent à toi. Ce qui attend ton accord porte la mention « À valider par Alexandre ». Les 10 décisions sont réunies à la fin, dans « Ce que j'attends de toi ».
:::

Étude du 27/11/2026, 1 h, pour Alexandre. Elle résume deux volets détaillés, à lire pour les preuves : \`marche.md\` (marché et langue, sources 2025-2026) et \`campagnes.md\` (paramétrage des campagnes). Les réglages exacts de \`campagnes.md\` sont dans les blocs repliables, sous chaque régie. Un chiffre marqué « hypothèse » n'a encore aucune vente SOSUITES derrière lui ; il sera remplacé par nos vrais chiffres dès les premiers jours de pub.

**Les mots utilisés**
- **VO** : la langue dans laquelle la série est tournée. Le modèle vidéo fait parler les personnages dans cette langue : les lèvres sont parfaites, gratuitement.
- **Doublage** : une autre langue posée sur la VO (≈ 0,20 $ par série). Sans **lip sync** (lèvres recalées sur la nouvelle voix : ≈ 3 $ par série avec Kling), les lèvres ne suivent pas.
- **Retourner** une série : la tourner une deuxième fois dans une autre VO, avec le même scénario traduit et les mêmes personnages.
- **Couloir** : un marché et une langue, avec leurs propres campagnes et leur propre budget.
- **ROAS net** : ce que la pub rapporte (net des frais Stripe et des remboursements) divisé par ce qu'elle coûte. 100 % = on rentre dans ses frais. « J0 » = le jour même, « J7 » = en 7 jours.
- **Mur** : l'épisode 5, là où l'on paie.

---

## 1. La recommandation

1. **Marché d'abord : les États-Unis, avec ≈ 70 % du budget, et un couloir français dès le premier jour (France, Belgique, Suisse romande), avec ≈ 30 %.** L'argent de la micro-série parle anglais : ≈ 42 % des achats hors Chine, contre 3 à 3,5 % pour le français, soit ≈ 12 fois plus. Mais en France, la vue coûte 2,3 fois moins cher (Meta : 6,95 $ les 1 000 vues, contre 16,08 $ aux États-Unis) et presque personne ne tourne en français. À valider par Alexandre · décision 1.
2. **Les séries du jour en VO anglaise ; le catalogue français (« Le Contrat Valmont », « Code Minuit », « Sang d'hiver ») reste en VO française et porte le couloir français.** Ensuite, chaque semaine, la meilleure série anglaise est retournée en VO française. On a ainsi des lèvres natives dans les deux langues, sans lip sync. À valider par Alexandre · décisions 1 et 2.
3. **Ton idée « voix françaises par défaut et doublage anglais » : non, pas pour monter en charge.** Une série jouée dans la langue du public bat la version doublée : 8 à 12 % de payeurs contre 3 à 5 %, et une pub 2,5 fois plus rentable (Diandian, 2026). Le français par défaut mettrait la version doublée sur le marché 12 fois plus gros. Il ne gagnerait que si SOSUITES prenait 12 fois plus de parts en français qu'en anglais, même avec un lip sync parfait. Tu as raison sur un point : il y a des parts à prendre en français. Mais on les prend en VO française.
4. **Aucun doublage avec lip sync par défaut, ni en français ni en anglais.** Le lip sync ne s'achète que pour la version anglaise d'une série française qui atteint au moins 80 % de l'efficacité de la VO anglaise au test de 48 h vers les États-Unis (40 €). Plus tard, il sert aussi à l'espagnol, au portugais et à l'allemand, si le modèle libre en essai passe. La VO sous-titrée par défaut et le doublage « au choix » (ta décision du 26/11) restent tels quels. Le test de 48 h : À valider par Alexandre · décision 9.
5. **Pas un euro de pub avant trois choses : le lot 2 en ligne, des prix en dollars pour les Américains, la mention IA sur chaque pub.** Décembre sert à préparer et à simuler, car la pub y coûte le plus cher de l'année. Le premier euro part début janvier. Une règle décide ensuite de la langue : si le couloir français fait au moins 30 % mieux que l'anglais deux semaines de suite, on passe à 2 séries du jour sur 7 en VO française, puis à 3. Le critère est le coût d'un payeur rapporté à ce qu'il rapporte en 7 jours. Les prix en dollars et le calendrier : À valider par Alexandre · décisions 6 et 10.

> **Ta décision de 0 h 15 (série de vendredi en VO française, version anglaise doublée).** Comme tu l'as demandé, l'étude a été faite sans en tenir compte. Ce qu'elle en dit : une série de vendredi en VO française est utile, car elle devient la 4e série du couloir français (c'est un retournage en avance). Pour les séries suivantes, je recommande de revenir à l'anglais par défaut tant que la règle de bascule n'a pas parlé. Garde la possibilité de tourner une nuit en français, construite cette nuit : c'est elle qui servira la bascule et les retournages (§ 4).

**Les chiffres qui comptent**

| Ce qu'on compare | Anglais | Français | Source |
|---|---|---|---|
| Poids dans les achats hors Chine, 2026 | ≈ 42 % | ≈ 3 à 3,5 % | estimation à partir de DataEye, Omdia, Sensor Tower |
| Taille du marché | États-Unis : 1,71 Md$ en 2026 (−2 %) | France : > 5 M$ par mois | Media Partners Asia, DataEye |
| Prix des 1 000 vues chez Meta | 16,08 $ (États-Unis) | 6,95 $ (France) | Lebesgue, 2026 |
| Concurrence | ≈ 290 000 séries ; 61 à 75 % des nouveautés faites par IA | quelques centaines de séries tournées en français (estimation) ; les 4 grandes applis passent du doublé ou du sous-titré | TMTPost, Media Partners Asia, Europe Business News |
| Ce que veut le public | aux États-Unis, pour un contenu étranger : 41 % préfèrent les sous-titres, 17 % le doublage | 74 % des Français préfèrent la VF | YouGov, Ifop |
| VO contre doublage | série finie 45-60 % (VO) contre 25-35 % (doublée) ; payeurs 8-12 % contre 3-5 % ; pub × 2,5 | même effet | Diandian, repris par TMTPost |
| Coût d'un payeur, cas moyen (hypothèse) | ≈ 57 $ | ≈ 25 $ | calcul, \`marche.md\` § 10 |

:::alerte L'alerte à connaître avant de dépenser
Avec les références du secteur, un payeur coûte ≈ 57 $ aux États-Unis et ≈ 25 $ en France dans le cas moyen. Le premier jour, il rapporte ≈ 8 € (panier net moyen, hypothèse). La règle de la mission coupe une série quand la pub ne rapporte pas 65 % de son coût en un jour, c'est-à-dire quand un payeur coûte plus de ≈ 12 €. Tant que nos vrais chiffres ne battent pas les références d'environ 4 fois aux États-Unis et de 2 fois en France, le moteur coupera presque tout. C'est prudent, et c'est voulu, mais il faut le savoir.

Je propose une option, à trancher par toi : juger la rentabilité à 7 jours, sur la série entière, en semi-automatique (§ 3.4). À valider par Alexandre · décision 4.
:::

---

## 2. Le plan de pub semaine par semaine

« S0 » est la semaine où le lot 2 est en ligne. Les semaines S1 à S4 sont le premier mois de pub réelle.

| Quand | Ce qui se passe | Pub (hors TVA) |
|---|---|---|
| **Maintenant → mi-décembre** | Comptes Meta, TikTok et Google créés et vérifiés, accès aux API demandés (§ 3) ; lot 2 fusionné et mis en ligne ; prix en dollars réglés ; 5 répliques muettes de « The Silence Room » refaites ; catalogue français fini | 0 € |
| **S0** (lot 2 en ligne, idéalement avant le 20/12) | Claude pose les clés. Les envois vers les régies tournent 24 h en simulation, puis en mode essai. Tu fais un parcours complet : arrivée par un lien de pub, mur, paiement de test. Conversion « Mur ép. 5 » créée chez Meta. L'envoi vers Google démarre, et avec lui son délai de 14 jours. 12 créas fabriquées (6 pour « The Silence Room », 6 pour « Valmont ») et relues par toi | 0 € |
| **S1** (au plus tôt le lundi 4 janvier 2027) | Meta États-Unis, « The Silence Room », 30 € par jour. Meta France-Belgique-Suisse, « Valmont », 15 € par jour. Aucune retouche pendant 72 h, sauf les coupes. Relevé chaque soir | 315 € |
| **S2** | Les créas coupées ou écartées sont remplacées. Le panier moyen est recalculé sur les vrais achats. **Bilan des 2 semaines** (§ 5). Vers le 11e jour, la limite de 500 € du compte Meta est atteinte : tu la montes à la main si le bilan le justifie. Premier retournage en VO française si le couloir français tient | 315 € |
| **S3** | Test : une série en VO française sous-titrée en anglais vers les États-Unis, 48 h, 40 €. Le budget américain monte si la pub rapporte au moins 100 % le jour même (+20 à 30 % toutes les 48 h). TikTok États-Unis à 25 € par jour, si Meta a eu 3 jours rentables. Rappel des visiteurs arrivés au mur sans payer, si cette audience dépasse 1 000 personnes | 355 à 630 € |
| **S4** | Bilan du mois : rentabilité à 7 jours des semaines 1 et 2, coût d'un payeur, projection à 30 jours. Règle de bascule entre le français et l'anglais. Décision sur le lip sync pour la série testée. Seuils recalés | 315 à 630 € |
| **Mois 2** | Google (YouTube Shorts) à 50 € par jour pendant 14 jours, si 7 jours ont été rentables. Canada anglais, Royaume-Uni et Australie si le ROAS net à J1 dépasse 110 % trois jours de suite. Québec quand son consentement est branché (§ 4) | selon les résultats |

La date de S1, le premier retournage de S2 et le test de S3 : À valider par Alexandre · décisions 10, 2 et 9.

**Le budget du mois 1** : ≈ 1 300 € si rien ne décolle (les deux couloirs au minimum, plus le test), jusqu'à 1 800 € si ça marche. Avec la TVA suisse de 8,1 %, cela fait ≈ 1 400 à 1 950 €. On ne dépense plus que si la pub rapporte.

**Les plafonds proposés** (À valider par Alexandre · décision 3)
- Plafond du jour : 45 € en S1-S2, 90 € en S3-S4. Le volet campagnes disait 40 € avant d'ajouter le couloir français.
- Plafond du mois 1 : 1 800 €.
- Limite de dépenses du compte Meta : 500 € au départ, montée par toi seul.
- La caisse de la pub reste séparée de celle de la production.

**Pourquoi ces montants**
- **30 € par jour aux États-Unis** : environ 8 arrivées au mur par jour (hypothèse : 3 à 4 € l'une), soit environ 55 par semaine. C'est juste assez pour que Meta sorte de sa phase d'apprentissage.
- **15 € par jour en France** : la vue y coûte 2,3 fois moins cher, donc on obtient à peu près autant d'arrivées au mur qu'avec 35 € aux États-Unis (hypothèse). Mais seule la moitié à deux tiers remonte jusqu'à Meta, à cause du bandeau de cookies.
- **Ce que 2 semaines apprennent** : le prix des vues, l'accroche de chaque créa, le coût d'un clic, environ 100 arrivées au mur par couloir (hypothèse), le taux d'achat au mur et quelques achats (3 à 10 par couloir). C'est assez pour choisir les créas et estimer le coût d'un payeur. C'est trop peu pour une rentabilité fiable, qui se lit au bout d'un mois.

---

## 3. Le paramétrage, réseau par réseau

### 3.0 Ce qui vaut pour les trois régies

- **Un compte d'entreprise « WinHealth Group SA » et un compte pub « SOSUITES » par régie.** Cela prépare la section « Pub payante » du hub, qui sera multi-produit : Maximum Insurance aura son propre compte.
- **Pays de facturation Suisse (Genève), devise EUR, fuseau Europe/Zurich**, carte de la société. La TVA suisse de 8,1 % s'ajoute aux factures (numéro CHE-…-TVA à saisir si WinHealth est assujettie). **Ces trois réglages ne se changent plus après coup** : les changer revient à repartir d'un compte neuf. La devise EUR : À valider par Alexandre · décision 5.
- **Une campagne = un pays, ou un groupe de pays de même langue, et une seule langue.** Jamais les États-Unis mélangés à d'autres pays.
- **La pub parle la langue de la VO de sa série**, avec des sous-titres incrustés dans cette langue.
- **Les règles communes à toutes les pubs**
  - 18 ans et plus partout ; mention IA sur chaque pub ;
  - aucun prix dans la pub, et « gratuit » seulement pour les épisodes 1 à 4 ;
  - les 3 premières secondes sans logo : un conflit, une réplique, un visage ;
  - ni sang ni arme en accroche : les règles de Meta sont plus strictes pour les pubs que pour les posts ;
  - en France, aucun mot d'anglais sans traduction (loi Toubon).
- **Le lien d'arrivée** porte la régie, le pays et la créa. Exemple pour Meta : \`https://www.sosuites.com/room?lang=en&src=meta-us&utm_source=meta&utm_medium=paid&utm_campaign=us_en_room_s1&utm_content=<nom de la créa>&utm_term={{ad.id}}&utm_id={{campaign.id}}\`. Le \`src\` donne les ventes par campagne dans le hub dès aujourd'hui. Le \`utm_content\` dit quelle créa a vendu.
- **Les noms** : la campagne s'appelle \`SOS · US · EN · room · S1 · mur\`, le groupe \`US · 18+ · large\`, et chaque pub porte le nom de sa créa.
- **Un seul juge : notre revenu net** (Stripe), rattaché à la pub par nos propres liens. Le ROAS affiché par les régies n'est qu'un indice : elles comptent large (une simple vue de la pub peut leur suffire pour compter une vente).
- **Les événements sont envoyés par le serveur** (lot 2.4) :
  - l'arrivée au mur de l'épisode 5 ;
  - le paiement lancé ;
  - l'achat, en valeur nette et en euros.

  Le pixel du navigateur attend l'accord du bandeau de cookies. Depuis l'Europe, seuls Meta et Google Analytics reçoivent des événements, et seulement avec cet accord. Les deux règles d'Europe : À valider par Alexandre · décision 7.

:::details Détail (campagnes.md § 1) : avant le premier euro, ce qui doit être vrai
| # | Condition | Qui | Où on le voit |
|---|---|---|---|
| 1 | Lot 2 fusionné et en ligne : provenance (2.1), revenu net (2.2), cohortes (2.3), événements vers les régies (2.4) | construction, puis l'accord d'Alexandre pour la mise en ligne et le rejeu des tables (\`db/provenance.sql\`, \`db/regies.sql\`) | \`/api/admin/cohortes\` ; journal \`_blockbuster/growth/regies/\` |
| 2 | Régies allumées **en simulation** d'abord (\`SOSUITES_REGIES=1\`, \`SOSUITES_REGIES_SIMULATION=1\`) : le journal montre les charges utiles prévues pendant au moins 24 h, rien ne part | Claude (interrupteurs de \`sosuites-flags\`) | journal de simulation |
| 3 | Puis envoi réel avec les codes d'essai (\`META_TEST_EVENT_CODE\`, \`TIKTOK_TEST_EVENT_CODE\`, \`GOOGLE_DM_VALIDATE_ONLY=1\`) : un parcours complet (arrivée par un lien \`?utm_…&fbclid=…\`, mur, paiement de test, achat) apparaît **une seule fois** dans « Tester les événements » de Meta (pixel et serveur dédoublonnés) | Claude pose les clés ; Alexandre fait le parcours | Gestionnaire d'événements |
| 4 | La valeur de l'achat arrive **nette et en EUR** (brut − frais Stripe − remboursé − litiges) | lot 2.2 + 2.4 | détail de l'événement Purchase |
| 5 | Une vente attribuée se voit dans le hub par campagne (\`src\`) et dans les cohortes par \`utm_content\` | lot 2.1, 2.3 | hub, ventes par campagne |
| 6 | Le mur dit clairement le prix et le rythme : « 19,99 € / semaine, résiliable à tout moment » (exigé par Meta pour un abonnement ; TikTok exige que la pub et la page disent la même chose) | relecture, puis correction si besoin | écran du mur (épisode 5) |
| 7 | Pages légales au nom de WinHealth Group SA en ligne (chantier \`legal-winhealth\` du 26/11) | déjà lancé | pied de page |
| 8 | Plafond de dépense posé **dans chaque régie** (mur extérieur) en plus des plafonds du lot 3 | Alexandre | réglages du compte publicitaire |

**Le pixel du navigateur ne voit presque rien aujourd'hui.** Sur le site, il ne se charge qu'après « accepter » dans le bandeau, pour TOUS les pays. Il envoie seulement \`PageView\` et des événements personnalisés (\`trackCustom\`). C'est le serveur (lot 2.4) qui rend les campagnes possibles. Il envoie les événements d'un visiteur des États-Unis qui n'a pas répondu au bandeau, et ne les envoie pas si le visiteur a refusé. Il n'envoie rien d'Europe sans l'accord du bandeau. Les anciens événements personnalisés du navigateur (\`paywall\`, \`checkout\`, \`paid\`) restent, mais ils ne servent JAMAIS d'événement d'optimisation : ils dépendent du bandeau et ne sont pas dédoublonnés.
:::

:::details Détail (campagnes.md § 2) : les trois comptes à créer, réglage par réglage
Règle commune aux trois : **un compte d'entreprise par société** (WinHealth Group SA) et **un compte publicitaire par produit**. **Pays, devise et fuseau se choisissent une fois.**

| | Meta | TikTok | Google |
|---|---|---|---|
| Où | business.facebook.com → créer un portefeuille business « WinHealth Group SA » (ou reprendre celui qui possède déjà la page Facebook et le compte Instagram de SOSUITES) → Paramètres de l'entreprise → Comptes → Comptes publicitaires → Créer | ads.tiktok.com → créer un **Business Center** « WinHealth Group SA » → Comptes publicitaires → Créer | ads.google.com → nouveau compte en « mode expert », sans créer de campagne (« passer ») |
| Nom du compte pub | \`SOSUITES\` | \`SOSUITES\` | \`SOSUITES\` |
| Pays de facturation | Suisse, adresse de WinHealth Group SA, Genève | Suisse (figé à la création) | Suisse |
| Devise | **EUR** | **EUR** | **EUR** |
| Fuseau | Europe/Zurich | (UTC+01:00) Zurich | (GMT+01:00) Zurich |
| TVA | 8,1 % suisse ajoutée aux factures (récupérable si WinHealth est assujettie : saisir son numéro CHE-…-TVA dans la facturation) | 8,1 % quand le pays de facturation est la Suisse (aide TikTok, mai 2026) | à relire sur la première facture |
| Moyen de paiement | carte de la société | carte de la société | carte de la société (paiements automatiques) |
| Identités | page Facebook SOSUITES + Instagram @sosuites_com (compte professionnel relié au portefeuille) | @sosuites relié au Business Center (pour les Spark Ads) ; secteur : médias et divertissement | chaîne YouTube « Sosuites » reliée au compte Google Ads |
| Vérifications | **Vérification de l'entreprise** (extrait du registre du commerce, justificatif d'adresse) ; **vérification du domaine** \`sosuites.com\` (enregistrement TXT dans Cloudflare) | vérification de l'entreprise demandée par le Business Center | **vérification de l'annonceur** (identité de la société) |
| Plafond extérieur | **Limite de dépenses du compte** : 500 € au départ, montée par Alexandre seul | budget de chaque groupe d'annonces ; pas de budget de campagne au début | budget quotidien de la campagne |

Claude pose ensuite les clés dans le secret Modal \`sosuites-regies\`, sans jamais les afficher. Alexandre ne fait que les générer et les lui donner.
:::

:::details Détail (campagnes.md § 3) : les trois événements envoyés par le serveur
| Marque | Quand | Meta (API Conversions + pixel) | TikTok (API Events) | Google Ads (Data Manager API) | GA4 (facultatif) | Valeur |
|---|---|---|---|---|---|---|
| **Mur** | 1re arrivée d'un contact au mur de l'épisode 5 d'une série (posée par le serveur) | \`ReachedEp5Paywall\` (personnalisé) → **conversion personnalisée « Mur ép. 5 »** à créer dans le Gestionnaire d'événements | \`ViewContent\` | action « Mur ép. 5 » (secondaire) | \`reached_ep5_paywall\` | aucune |
| **Paiement lancé** | session Stripe créée | \`InitiateCheckout\` | \`InitiateCheckout\` | action « Paiement » (secondaire) | \`begin_checkout\` | prix TTC du produit |
| **Achat** | relu après coup dans les achats (frais Stripe attendus 2 h, sinon estimés à 3,25 % + 0,25 € et marqués) | \`Purchase\` | \`Purchase\` | action « Achat » (**principale**) | \`purchase\` | **net, EUR** |

- Les renouvellements de SOSUITES+ ne sont pas annoncés, pas plus que les achats faits dans les applis.
- **Europe** : un événement ne part que si le visiteur a accepté le bandeau, et seulement vers Meta et GA4, les deux régies que le bandeau nomme. TikTok et Google ne reçoivent rien d'Europe tant que le bandeau ne les nomme pas (choix par défaut (a), qu'Alexandre doit valider).
- **Google** : les conversions envoyées ne servent aux enchères qu'après **14 jours d'essai**. Il faut envoyer dès la semaine 0, avec \`GOOGLE_DM_VALIDATE_ONLY=1\` d'abord.
- **Qualité de la correspondance** chez Meta : adresse IP, agent du navigateur et \`fbc\` (construit depuis le \`fbclid\` de l'arrivée) pour tous ; adresse e-mail hachée pour un compte connecté. Elle se lit dans le Gestionnaire d'événements (note sur 10) : viser au moins 6.
- **Fenêtres d'attribution** des régies : par défaut, 7 jours après le clic ou 1 jour après l'affichage, chez Meta comme chez TikTok. On les laisse : elles servent l'apprentissage des régies. Nos décisions se prennent sur nos cohortes.
:::

:::details Détail (campagnes.md § 7) : le lien d'arrivée et les noms, pour chaque régie
L'adresse courte garde ses paramètres jusqu'au lecteur : \`fbclid\` et \`utm_…\` sont ajoutés ; un \`src\` donné dans l'adresse REMPLACE celui de la destination, et la limite est de 2 048 signes.

Modèle (une adresse par pub ; le mot est celui de la pub, qui mène au clip suivant sa coupe) :

\`\`\`
Meta    https://www.sosuites.com/<mot>?lang=en&src=meta-us&utm_source=meta&utm_medium=paid&utm_campaign=us_en_room_s1&utm_content=<asset_id>&utm_term={{ad.id}}&utm_id={{campaign.id}}
TikTok  https://www.sosuites.com/<mot>?lang=en&src=tiktok-us&utm_source=tiktok&utm_medium=paid&utm_campaign=us_en_room_s1&utm_content=<asset_id>&utm_term=__CID__&utm_id=__CAMPAIGN_ID__
Google  https://www.sosuites.com/<mot>?lang=en&src=google-us&utm_source=google&utm_medium=paid&utm_campaign=us_en_room_s1&utm_content=<asset_id>&utm_term={creative}&utm_id={campaignid}
\`\`\`

- \`src\` = \`<régie>-<pays>\`, court et fermé. Il donne **dès aujourd'hui** les ventes par campagne dans le hub, même avant le lot 2 (il est déjà porté jusqu'aux métadonnées de Stripe). Il reste sous la borne de 40 valeurs par série et par jour.
- \`utm_content\` = l'\`asset_id\` écrit en clair, jamais dans \`src\`. \`utm_term\` et \`utm_id\` reçoivent les identifiants de la régie par ses macros, pour relier sa dépense à nos ventes.
- \`fbclid\`, \`ttclid\` et \`gclid\` sont ajoutés par les régies elles-mêmes : rien à écrire.
- \`lang=en\` pour une pub anglaise, rien pour une pub française. Une pub française vers les États-Unis porte \`lang=en\` pour l'interface, ses sous-titres étant déjà incrustés.
- Noms dans les régies : campagne \`SOS · <PAYS> · <LANGUE> · <mot> · S<étape> · <événement>\`, groupe \`<PAYS> · 18+ · large\`, pub = \`asset_id\`.
:::

### 3.1 Meta (Facebook et Instagram) : la première régie, dès S1

**À faire à la main tout de suite (0 €)**
1. Créer un portefeuille business « WinHealth Group SA », ou reprendre celui qui possède déjà la page Facebook et @sosuites_com. Y créer le compte pub « SOSUITES » (Suisse, EUR, Europe/Zurich).
2. Faire les deux vérifications :
   - vérification de l'entreprise (extrait du registre du commerce, justificatif d'adresse) ;
   - vérification du domaine sosuites.com (un enregistrement TXT dans Cloudflare).
3. Vérifier à qui appartient le pixel 979799104922616, que le site charge déjà (Paramètres de l'entreprise → Sources de données → Ensembles de données). S'il appartient à un autre portefeuille (Proplace ?), deux voies : le faire partager, ou en créer un neuf « SOSUITES web ». Dans ce cas, Claude change le réglage du site.
4. Générer le jeton de l'API Conversions (Gestionnaire d'événements → le pixel → Paramètres) et le donner à Claude, qui le pose sans l'afficher.
5. Pour le lot 3 : créer une appli « Business » avec l'API Marketing et un utilisateur système « sosuites-moteur ». Il a le droit de lire seulement ; le droit d'écrire n'est donné qu'au passage en semi-automatique.
6. Poser la limite de dépenses du compte à 500 €. Dans la facturation, mettre WinHealth Group SA comme « bénéficiaire et payeur » : Meta l'exige pour les pubs vues dans l'Union européenne.

**Les deux premières campagnes**

| Réglage | Couloir anglais | Couloir français |
|---|---|---|
| Nom | \`SOS · US · EN · room · S1 · mur\` | \`SOS · FR · FR · valmont · S1 · mur\` |
| Série | « The Silence Room », après les 5 répliques refaites | « Le Contrat Valmont » (proposé), puis « Code Minuit » |
| Objectif | Ventes, Advantage+ (budget, audience et emplacements automatiques) | idem |
| Pays | États-Unis seuls | France, Belgique, Suisse (le Québec plus tard) |
| Langue | aucune restriction | français (utile en Belgique et en Suisse) |
| Âge et ciblage | 18 ans et plus, tous, ciblage large, aucun intérêt | idem ; suggestion d'audience : femmes de 25 à 54 ans (70 % du public français) |
| Événement optimisé | « Mur ép. 5 », puis « Achat » dès 50 achats en 7 jours | idem (le seuil des 50 achats viendra plus tard ici, car une partie des achats ne remonte pas) |
| Enchère | Volume le plus élevé, sans plafond de coût | idem |
| Budget | 30 € par jour | 15 € par jour |
| Créas | 5 ou 6, vraiment différentes (voir plus bas) | idem, en français |
| Améliorations automatiques | coupées : musique ajoutée, retouches, sous-titres automatiques, variations du texte | idem |
| Attribution | 7 jours après le clic ou 1 jour après la vue (réglage par défaut) | idem |
| Règle d'or | aucune retouche pendant 72 h sauf les coupes ; un changement de budget par 48 h au plus | idem |

Les premières séries payantes (« The Silence Room » aux États-Unis, « Le Contrat Valmont » en France) : À valider par Alexandre · décision 8. Le couloir français à 15 € par jour dès S1 : À valider par Alexandre · décision 1.

**Les 6 créas de chaque série**

| # | Créa | Durée |
|---|---|---|
| 1 | Le témoin : la pub du jour actuelle (épisodes 1 à 3) | ≈ 2 min 20 |
| 2 | Une accroche choc de 3 s tirée des épisodes 3-4, puis les épisodes 1-2 | 60 à 90 s |
| 3 | Une autre accroche de 3 s (autre personnage, autre émotion), même suite | 60 à 90 s |
| 4 | L'entrée directe à l'épisode 2, avec une coupe au suspense de l'épisode 3 | 60 à 90 s |
| 5 | L'entrée à l'épisode 3, avec une coupe au suspense de l'épisode 4, tout près du mur | 45 à 75 s |
| 6 | Un extrait : une scène forte de 15 à 20 s | 20 à 25 s |

Chaque créa se termine par la carte « 4 premiers épisodes gratuits » et l'adresse \`sosuites.com/<mot>\`.

**Ensuite**
- **Étape « montée »** : une campagne neuve avec les seules créas gagnantes, reprises par leur publication existante pour garder les réactions. Le budget monte de 20 à 30 % toutes les 24 à 48 h, jamais plus de 30 % en 24 h.
- **Rappel** : on vise les visiteurs arrivés au mur sans payer dans les 7 derniers jours, avec 5 à 10 % de la dépense. On l'ouvre quand cette audience dépasse 1 000 personnes et que la dépense du jour dépasse 60 €.

:::details Meta, réglages exacts de la première campagne (campagnes.md § 5.1)
| Réglage | Valeur | Pourquoi |
|---|---|---|
| Nom | \`SOS · US · EN · room · S1 · mur\` | lisible dans le cockpit |
| Objectif | **Ventes** ; Advantage+ laissé allumé (budget de campagne, audience Advantage+, emplacements Advantage+) | avec un seul groupe d'annonces, c'est la même chose que « ABO, 1 groupe » de la mission ; c'est la forme que Meta pousse en 2026 |
| Lieu de conversion | Site web, pixel SOSUITES | web d'abord : les applis ne sont pas dans les magasins |
| Événement | **semaines 1 et 2 : conversion personnalisée « Mur ép. 5 »** ; passage à \`Purchase\` dès 50 achats en 7 jours sur la campagne ; « valeur la plus élevée » (valeurs nettes) plus tard | règle de la mission (« ReachedEp5Paywall tant que < 50 achats par semaine ») ; un achat par jour n'apprend rien |
| Enchère | « Volume le plus élevé » (sans plafond de coût) | aucun coût cible connu tant qu'il n'y a pas de ventes |
| Budget | **30 € par jour** sur la campagne | environ 8 arrivées au mur par jour (hypothèse : 3 à 4 € l'une), soit environ 55 par semaine : juste assez pour sortir de l'apprentissage. Au-dessus des 16 à 24 € par jour de la mission (2 à 3 × T) pour cette raison |
| Pays | **États-Unis seuls** | décision du 23/11 |
| Âge, sexe | 18 ans et plus, tous | ciblage large ; aucune pub vers des mineurs |
| Intérêts | aucun | la créa fait le ciblage |
| Langue | aucune restriction | les États-Unis en entier |
| Emplacements | Advantage+ (tous) ; vidéo 9:16 | Reels et Stories d'abord ; Meta adapte le reste |
| Créas | **5 ou 6, toutes différentes** dans le même groupe | la mission dit 5 ; Meta, en 2026, demande des créas vraiment différentes ; plus de 6 affamerait chaque créa à 30 € par jour |
| Améliorations automatiques Advantage+ | **à couper** : musique ajoutée, retouches visuelles, sous-titres automatiques, variations du texte | nos créas ont leur son, leurs sous-titres incrustés et leur carte de fin ; une musique ajoutée par Meta couvrirait les voix |
| Bouton | « Regarder plus » | |
| Attribution | 7 jours après le clic ou 1 jour après l'affichage (défaut) | les fenêtres servent l'apprentissage de la régie |
| Pendant l'apprentissage | aucune retouche pendant 72 h, sauf les coupes ; au plus un changement de budget par 48 h | toute retouche relance l'apprentissage |
:::

:::details Meta, montée et rappel (campagnes.md § 5.2 et § 5.3)
**Étape 2 « montée »**
- **Déclencheur** (mission) : ROAS net D0 ≥ 100 % (ou D1 ≥ 105 %) sur la série et le cluster.
- Une campagne neuve \`SOS · US · EN · room · S2\`, budget de campagne, **seulement les créas gagnantes** reprises par leur publication existante (« utiliser une publication existante » : les réactions et commentaires suivent).
- Hausse de **+20 à +30 % toutes les 24 à 48 h**, jamais plus de 30 % en 24 h (en dur dans le lot 3), jusqu'au plafond du jour. L'événement passe à \`Purchase\`. Un objectif de ROAS n'est posé qu'après 4 semaines, au niveau que montrent les cohortes.
- L'étape 1 reste ouverte, à petit budget, pour tester les créas neuves de la fabrique.

**Rappel**
- Audience personnalisée : **« Mur ép. 5 atteint, sans achat, 7 derniers jours »**, faite des événements du lot 2.4. Le mur est la marque la plus proche de l'achat.
- Rappel de 15 s très tendu (fabrique), **5 à 10 % de la dépense**, à ouvrir seulement quand l'audience dépasse 1 000 personnes et que la dépense du jour dépasse 60 € environ. En dessous, Meta ne diffuse presque pas.
- Les acheteurs des 30 derniers jours sont exclus de la prospection dès qu'ils sont assez nombreux.
:::

:::details Meta, les créas : montage et règles (campagnes.md § 6)
| # | Type (mission) | Montage | Durée | Ce qu'elle teste |
|---|---|---|---|---|
| 1 | témoin | la pub du jour actuelle (épisodes 1 à 3, coupe au 3e clip de l'épisode 3) | environ 2 min 20 | la référence |
| 2 | TYPE_A accroche 1 | **3 s choc tirées des épisodes 3-4** (une réplique qui frappe, une révélation), puis le corps des épisodes 1-2 | 60 à 90 s | l'accroche |
| 3 | TYPE_A accroche 2 | une autre accroche de 3 s (un autre personnage, une autre émotion : trahison, face-à-face), même corps | 60 à 90 s | l'accroche, contre la 2 |
| 4 | TYPE_B entrée ép. 2 | entrée directe à l'épisode 2, coupe au suspense de l'épisode 3 | 60 à 90 s | l'entrée en cours d'histoire |
| 5 | TYPE_B entrée ép. 3 | entrée à l'épisode 3, coupe au suspense de l'épisode 4 : l'arrivée mène tout près du mur | 45 à 75 s | le chemin le plus court vers l'achat |
| 6 | extrait | une scène-totem de 15 à 20 s + carte de fin | 20 à 25 s | le format court |

Règles de montage communes :
- **Les 3 premières secondes sans logo ni générique** : un conflit, une réplique, un visage qui réagit.
- **Sous-titres incrustés dans la langue de la pub**, toujours : une partie des gens regarde sans le son.
- **Carte de fin** : « 4 premiers épisodes gratuits » + \`sosuites.com/<mot>\`. La carte du jour (« chaque jour à 18 h ») ne va que sur les séries du jour.
- **Aucun prix dans la pub.** Le mur dit le prix et le rythme de l'abonnement. « Gratuit » ne s'écrit que pour ce qui l'est vraiment, les épisodes 1 à 4.
- **Contenus choquants** : Meta interdit dans les pubs les images choquantes, sensationnelles ou trop violentes, avec une règle plus stricte que pour les posts. Pas de sang, d'arme braquée ou de blessure en accroche (« Sang d'hiver » : la tension par les visages et les répliques, pas par le gore). L'accroche ne doit jamais ressembler à une vraie information ou à un fait réel.
- **IA** : TikTok, case cochée sur chaque pub. Meta pose lui-même l'étiquette « Infos sur l'IA » (détection automatique des outils tiers depuis le 1/06/2026) ; la déclaration de l'annonceur n'est obligatoire que pour les pubs politiques, que SOSUITES ne fait pas. Ne jamais prendre le visage d'une vraie personne connue.
- Texte de la pub (2 lignes) dans la langue de la pub : une question du suspense, puis « Episodes 1–4 free ».
- Nom de chaque fichier et de chaque pub = son **\`asset_id\`** : \`<racine sur 8>-<type>-<langue>-<empreinte sur 6>\`, par exemple \`de5c2df1-accroche-en-a1b2c3\`.

**Le renouvellement** : quand la fréquence dépasse 2,3, ou que le taux de clic baisse de plus de 25 % sur 3 jours pour une série rentable, on produit l'asset qui manque : TYPE_A (5 accroches neuves), TYPE_B (nouvelle entrée), TYPE_C (bandeau d'un commentaire, seulement un vrai commentaire reçu), TYPE_D (compilation 3-4 min), TYPE_E (rappel 15 s). À 30 € par jour aux États-Unis, la fréquence montera lentement. Au début, le renouvellement vient surtout des créas que Meta a écartées.
:::

:::details Meta, le pixel et les accès aux API (campagnes.md § 2)
**Le pixel Meta qui existe déjà.** Le site charge le pixel \`979799104922616\`, qui vient de la toute première version du site (valeur par défaut de \`META_PIXEL_ID\`). Avant toute chose, il faut vérifier dans Paramètres de l'entreprise → Sources de données → Ensembles de données qu'il appartient bien au portefeuille de SOSUITES. S'il appartient à un autre portefeuille (Proplace, par exemple), deux voies : le faire partager, ou en créer un neuf « SOSUITES web » et changer \`META_PIXEL_ID\` dans \`sosuites-flags\`, ce que Claude fait. Le serveur envoie au MÊME pixel que le navigateur, c'est ce qui permet le dédoublonnage.

- **Pour le lot 2 (envoyer les événements)** : Gestionnaire d'événements → le pixel → Paramètres → API Conversions → générer un jeton → \`META_CAPI_TOKEN\`.
- **Pour le lot 3 (lire la dépense, puis écrire budgets et pauses)** : une appli « Business » sur developers.facebook.com avec l'API Marketing, et un **utilisateur système** « sosuites-moteur » dans le portefeuille. Droit **\`ads_read\` seul** pendant la simulation, \`ads_management\` au passage en semi-automatique. Pour ses propres comptes, le niveau d'accès de base suffit (renommé « Marketing API Access Tier » le 4/05/2026).
:::

:::details Meta, le couloir français (campagnes.md § 5.6)
L'étude finale (ci-dessus) retient **15 € par jour**, France, Belgique et Suisse, le Québec plus tard, quand son consentement est branché. Ce volet, écrit avant, proposait une option à 20 € par jour pendant 14 jours (280 €), avec le Québec dans le même groupe : là où ils divergent, l'étude l'emporte.

- Série : « Code Minuit » ou « Sang d'hiver » dès qu'elle est complète, ou « Le Contrat Valmont ». 18 ans et plus, ciblage large.
- L'impression y coûte environ deux fois moins cher qu'aux États-Unis (Meta en 2026 : environ 7 à 10 $ les 1 000 vues en France, 16 à 23 $ aux États-Unis, selon des relevés de tiers).
- **Le revers, à dire franchement** : d'Europe, seuls partent vers Meta les événements des visiteurs qui ont accepté le bandeau. Meta optimisera donc sur une partie seulement des murs et des achats, et TikTok et Google n'en recevront aucun. Le Québec (Canada) n'est pas dans la liste « Europe » du code : ses événements partent comme ceux des États-Unis. La loi 25 du Québec sur les témoins est à relire avant d'y dépenser.
- Pour la facturation dans l'Union : renseigner « bénéficiaire et payeur » = WinHealth Group SA, comme Meta l'exige pour une pub diffusée dans l'Union européenne.
:::

:::details Le test qui tranche la langue : VO française sous-titrée vers les États-Unis (campagnes.md § 5.7)
L'étude finale le place en S3 (48 h, 40 €). À valider par Alexandre · décision 9.

- **Quand** : dès que la campagne américaine en VO anglaise a une semaine de chiffres, pour avoir un point de comparaison.
- **Quoi** : une série en VO française, la créa la plus forte, sous-titres anglais incrustés, page d'arrivée \`?lang=en\`. 48 h à 20 € par jour (40 €), même réglage que la première campagne Meta (États-Unis seuls).
- **Lecture** : coût par arrivée au mur et taux d'achat au mur, comparés à la VO anglaise.
  - Si la VO française sous-titrée atteint au moins 80 % de l'efficacité de la VO anglaise (seuil de l'étape B de la mission), le doublage anglais avec lip sync se paie pour CETTE série seulement.
  - Sinon, la VO française reste pour le marché francophone et les séries pour les États-Unis se tournent en anglais.
- C'est la manière la moins chère de répondre à ta question avec tes propres chiffres plutôt qu'avec ceux du marché.
:::

### 3.2 TikTok : après 3 jours rentables sur Meta

**À faire à la main tout de suite (0 €)**
1. Créer un Business Center « WinHealth Group SA » et le compte pub « SOSUITES ». Le pays (Suisse) est figé à la création. Devise EUR, fuseau de Zurich ; la TVA de 8,1 % s'applique d'elle-même.
2. Relier @sosuites au Business Center, dans le secteur « médias et divertissement ».
3. Faire la vérification de l'entreprise.
4. Créer un pixel Web relié par l'API Events seule, sans aucun code dans le navigateur.
5. S'inscrire comme développeur sur l'API TikTok for Business, pour le lot 3. La revue prend de quelques jours à deux semaines.

**La campagne**
- **Type** : Smart+, objectif Ventes, sur le site web. États-Unis seuls, ciblage et emplacements automatiques.
- **Événement** : « ViewContent » (c'est le mur), puis l'achat dès 50 achats par semaine.
- **Budget** : un groupe d'annonces à 25 € par jour, sans budget de campagne, 7 jours sans retouche. TikTok demande plus de 20 $ par jour et par groupe.
- **Créas** : les mêmes que chez Meta, recadrées pour les zones sûres de TikTok, son allumé.
- **Case « contenu généré par IA » cochée sur chaque pub** : sans elle, la pub est refusée. Les améliorations automatiques sont coupées.
- **Plus tard** : les Spark Ads (pubs faites à partir de nos posts), quand les posts partiront en direct et non plus en brouillon.
- **Pas de couloir français sur TikTok** tant que le bandeau de cookies ne nomme pas TikTok : la régie ne recevrait aucun événement d'Europe et n'apprendrait rien. À valider par Alexandre · décision 7.

:::details TikTok, réglages exacts (campagnes.md § 5.4 et § 2)
- **Déclencheur** : 3 jours rentables sur Meta (mission). Tant que ce n'est pas le cas, le compte, le pixel et l'API Events sont prêts et l'API reçoit déjà les événements des visiteurs venus de Meta : TikTok n'apprend rien de ses propres pubs, mais tout est réglé.
- Campagne **Smart+, objectif Ventes, lieu de l'optimisation Site web**, États-Unis seuls, ciblage automatique, emplacements automatiques. Événement : \`ViewContent\` (= le mur) au début, \`Purchase\` dès 50 achats par semaine.
- **Budget** : un groupe d'annonces à **25 € par jour**, sans budget de campagne (« sans limite »). TikTok demande plus de 20 $ par jour par groupe et plus de 50 $ par campagne quand un budget de campagne est posé. Le « 2 × T » de la mission (16 € par jour) est sous ce minimum. Durée : 7 jours sans retouche.
- Créas : les mêmes que Meta, avec les zones sûres de TikTok (\`placement: "tiktok"\` de la fabrique), son allumé. Pubs classiques d'abord. Les Spark Ads (sur les posts de @sosuites) viennent quand les posts organiques sont publiés en direct : aujourd'hui ils partent en brouillon, faute de validation de l'appli par TikTok.
- **Case « Cette pub contient du contenu généré par IA » cochée sur CHAQUE pub** : sans elle, la pub est refusée ou restreinte (règle de TikTok de novembre 2026). Améliorations automatiques et créas recommandées coupées.
- Accroche : TikTok mesure les vues de **2 s et 6 s**, pas de 3 s. Le seuil de 22 % de la mission est à recaler sur TikTok.
- **Compte** : Business Center « WinHealth Group SA » sur ads.tiktok.com → Comptes publicitaires → Créer ; nom \`SOSUITES\` ; Suisse (figé à la création) ; EUR ; fuseau (UTC+01:00) Zurich ; TVA de 8,1 % quand le pays de facturation est la Suisse (aide TikTok, mai 2026) ; carte de la société ; @sosuites relié au Business Center (pour les Spark Ads), secteur médias et divertissement.
- **Pour le lot 2** : Gestionnaire d'événements → créer un pixel **Web**, relié par l'API Events seule (aucun code dans le navigateur) → \`TIKTOK_PIXEL_CODE\`, \`TIKTOK_EVENTS_TOKEN\`.
- **Pour le lot 3** : inscription développeur sur l'API TikTok for Business, puis une appli autorisée sur le compte pub. Revue de « quelques jours à deux semaines ».
:::

### 3.3 Google (YouTube Shorts) : après 7 jours rentables, au mois 2

**À faire à la main tout de suite (0 €)**
1. Créer le compte Google Ads en « mode expert », sans créer de campagne. Suisse, EUR, fuseau de Zurich.
2. Faire la vérification de l'annonceur et relier la chaîne YouTube « Sosuites ».
3. Remplir le formulaire d'accès à la Data Manager API : l'accès se donne sur demande.
4. Créer les actions de conversion, en import : « Achat » (principale), « Paiement » et « Mur » (secondaires).
5. Demander l'accès à l'API Google Ads pour le lot 3. Le niveau « Explorer » suffit pour nos propres comptes.

**Le délai de 14 jours** : Google ne se sert d'une conversion pour ses enchères que 14 jours après le premier envoi. On envoie donc dès S0, pour que tout soit prêt au mois 2.

**La campagne**
- **Type** : Demand Gen. Pas de campagne d'appli, car le parcours se fait sur le web.
- **Créas** : des vidéos verticales de 15 à 60 s, plus une compilation des épisodes 1 à 4 (3 à 4 min).
- **Enchère** : « Maximiser les conversions », sans coût cible pendant 14 jours, puis avec un coût cible.
- **Budget** : 50 € par jour pendant 14 jours.
- **Pourquoi en dernier** : Google est la régie la plus chère à faire apprendre. Son guide demande un budget du jour d'au moins 10 fois le coût cible.

:::details Google, réglages exacts (campagnes.md § 5.5 et § 2)
- **Déclencheur** : 7 jours rentables sur Meta ou TikTok (mission). Les applis ne sont pas dans les magasins : pas de campagne pour applis, Demand Gen pour le web.
- Vidéo verticale 9:16 de 15 à 60 s, plus la compilation de 3 à 4 min (épisodes 1 à 4, TYPE_D) pour le flux YouTube. Google ne laisse pas choisir « Shorts seulement » : il place selon le format.
- Conversion principale : **« Achat »** (Data Manager API). « Mur » reste secondaire, et ne passe principale que s'il y a moins de 30 achats par mois au démarrage.
- Enchère : « Maximiser les conversions » sans coût cible pendant 14 jours. Puis un CPA cible, avec le budget du jour à 10 fois ce CPA au moins, comme le dit le guide de Google (qui ajoute « 100 $ par jour au minimum »). Google est donc la régie la plus chère à faire apprendre : on la garde pour la fin, comme la mission.
- Budget de départ : 50 € par jour pendant 14 jours, seulement si le déclencheur est atteint.
- **Compte** : ads.google.com → nouveau compte en « mode expert », sans créer de campagne (« passer ») ; nom \`SOSUITES\` ; Suisse ; EUR ; fuseau (GMT+01:00) Zurich ; TVA à relire sur la première facture ; carte de la société (paiements automatiques) ; chaîne YouTube « Sosuites » reliée au compte Google Ads ; **vérification de l'annonceur** (identité de la société) ; plafond : le budget quotidien de la campagne.
- **Pour le lot 2** : formulaire d'intérêt de la **Data Manager API** (accès sur demande), projet Google Cloud, écran de consentement OAuth avec la portée \`…/auth/datamanager\`, jeton de rafraîchissement ; dans Google Ads : Objectifs → Conversions → nouvelle action **Site Web**, « importer manuellement » → \`GOOGLE_ADS_CONVERSION_ACHAT\` (+ \`…_PAIEMENT\`, \`…_MUR\`).
- **Pour le lot 3** : accès à l'API Google Ads, géré depuis le projet Google Cloud depuis la fin des jetons de développeur (9/09/2026). L'accès « Explorer » suffit pour ses propres comptes. Les demandes de niveau supérieur ont du retard (annonce de Google de février 2026).
:::

### 3.4 Les seuils : ce qui coupe, ce qui monte

Le point de départ est un panier net de 8 € pour un premier achat (hypothèse centrale, recalculée après le retrait du pack de 100 pièces). Il sera remplacé par la vraie moyenne dès 30 achats.

| Règle | Ce que dit la mission | Ce que je propose d'ajouter (à valider) |
|---|---|---|
| Coupe précoce d'une créa | dépense ≥ 4 €, et accroche à 3 s < 22 % ou clic 2,5 fois plus cher que les autres créas de la série | au moins 1 000 vues et 24 h de diffusion avant de juger. À 4 €, une créa n'a eu que 200 à 250 vues aux États-Unis |
| Coupe sèche | dépense ≥ 12 €, 0 achat et moins de 3 arrivées au mur | même plancher de 1 000 vues |
| Coupe rentabilité | dépense ≥ 20 € sur 48 h et ROAS net à J1 < 65 % | jugée sur la série et le couloir, pas sur une créa, après 80 € et 7 jours. Arrêt si le ROAS net à J7 est sous 25 %. Entre 25 et 100 % : on garde le budget, on renouvelle les créas et on juge à J14 |
| Créa écartée par Meta | — | moins de 500 vues en 3 jours : Meta l'a jugée d'avance ; on la remplace au lot suivant |
| Hausse | ROAS net à J0 ≥ 100 % (ou à J1 ≥ 105 %) : +20 à 30 % toutes les 24 à 48 h, sous le plafond du jour | une seule hausse par 48 h pendant l'apprentissage |
| Expansion | 3 jours rentables sur Meta : TikTok ; 7 jours : Google ; ROAS net à J1 ≥ 110 % pendant 3 jours : pays suivants | — |
| Pause automatique | le bouton de pause globale | plafond atteint ; « signal cassé » (3 achats Stripe en 6 h sans aucun événement reçu par la régie) ; remboursements et litiges au-delà de 5 % des ventes sur 7 jours ; pub refusée ou compte restreint ; régie qui dépense plus de 120 % du budget prévu |

Les ajouts de la dernière colonne : À valider par Alexandre · décision 4.

Ce que veut dire la coupe à J7 : un payeur peut coûter jusqu'à 4 fois ce qu'il rapporte en 7 jours. S'il rapporte ≈ 10 € en 7 jours aux États-Unis et ≈ 7 € en France (hypothèses), il peut y coûter jusqu'à ≈ 40 € et ≈ 28 €. Dans le cas moyen, la France passe (≈ 25 $) et les États-Unis non (≈ 57 $) : il faudra y faire ≈ 1,3 fois mieux que les références.

:::details Le coût cible T et les règles en détail (campagnes.md § 8)
**Le coût cible T (recalculé le 27/11).** Le pack de 100 pièces a été retiré le 26/11 : on entre désormais à 500 pièces (4,99 €). T = **panier net du premier jour** (mission), avec des cartes des États-Unis (frais Stripe de 3,25 % + 0,25 €) : c500 → 4,58 €, c1000 → 9,42 €, c2000 et SOSUITES+ semaine → 19,09 €, SOSUITES+ mois → 48,12 €.

| Scénario (hypothèse : la répartition des premiers achats) | T |
|---|---|
| Bas : 85 % c500, 10 % c1000, 5 % semaine | 5,8 € |
| **Central : 65 % c500, 15 % c1000, 5 % c2000, 15 % semaine** | **8,2 €** |
| Haut : 45 % c500, 20 % c1000, 10 % c2000, 20 % semaine, 5 % mois | 12,1 € |

On part de **T = 8 €**. Le lot 2.3 le remplace par la vraie moyenne dès 30 premiers achats. Le premier achat d'une série du jour déclenche le tournage de ses épisodes 6 à 8 (environ 7 à 11 €, une fois par série) : ce coût n'est pas compté dans T.

**Ce qu'il faut savoir avant de lire un ROAS du premier jour.** Les applis de micro-séries ne rentabilisent pas leurs pubs le premier jour : elles les paient sur des semaines. Selon des estimations de presse, ReelShort a dépensé environ la moitié de son revenu de 2025 en marketing. Pour les 8 grandes applis du genre, 68 % des téléchargements américains de 2026 viennent encore de la pub (Sensor Tower, 23/11/2026). Avec un taux d'achat au mur de 3 à 5 % (hypothèse), une arrivée au mur rapporte 0,25 à 0,40 € net le premier jour, alors qu'elle coûtera probablement plusieurs euros au début. SOSUITES a pour lui de vendre sur le web : environ 92 % du prix arrive net, contre 70 % environ dans un magasin d'applis.

| Règle | Mission (inchangée) | Ajout proposé pour l'essai (à valider) |
|---|---|---|
| **Coupe précoce** d'une créa | dépense ≥ 0,5 T (4 €) ET (accroche 3 s < 22 % OU CPC > 2,5 × médiane des créas de la série) | **plancher** : au moins 1 000 impressions ET 24 h de diffusion. À 4 €, une créa n'a eu que 200 à 250 impressions aux États-Unis, trop peu pour juger une accroche. TikTok : seuil recalé sur les vues de 2 s (la médiane des créas de la série × 0,8, en attendant la mesure) |
| **Coupe sèche** d'une créa | dépense ≥ 1,5 T (12 €) ET 0 achat ET moins de 3 arrivées au mur | même plancher de 1 000 impressions |
| **Coupe rentabilité** | dépense ≥ 2,5 T (20 €) sur 48 h ET ROAS net D1 < 65 % | pendant l'étape 1, jugée **sur la série et le cluster**, pas sur une créa (un achat de plus ou de moins fait varier le ROAS d'une créa de 0 à 100 %). Seulement après 10 T (80 €) et 7 jours. Arrêt du test de la série si ROAS net D7 < 25 % ; entre 25 % et 100 %, on garde le budget, on renouvelle les créas et on juge à J14 |
| **Créa écartée par Meta** | — | moins de 500 impressions après 3 jours : Meta l'a jugée d'avance. Ce n'est pas une perdante prouvée ; on la remplace au lot de créas suivant |
| **Hausse** | ROAS net D0 ≥ 100 % (ou D1 ≥ 105 %) ⇒ +20 à +30 % toutes les 24 à 48 h, jamais +100 % d'un coup, sous le plafond du jour | une seule hausse par 48 h tant que le groupe est en apprentissage |
| **Expansion** | 3 jours rentables sur Meta ⇒ proposer TikTok ; 7 jours ⇒ Google ; ROAS net D1 ≥ 110 % 3 jours ⇒ cluster suivant (test sous-titré 48 h, puis doublage si ≥ 80 %) | — |
| **Pause globale** (automatique, en plus du bouton) | — | (1) dépense du jour ≥ plafond ; (2) **signal cassé** : au moins 3 achats Stripe en 6 h sans aucun événement reçu par la régie, ou des événements sans achats ; (3) remboursements et litiges > 5 % des ventes sur 7 jours ; (4) pub refusée ou compte restreint ; (5) dépense de la régie > 120 % du budget prévu |
| **Repos / résurrection** | série saturée sur tous ses angles ⇒ repos 45 jours, puis test de résurrection (TYPE_B ou épisodes 9 à 16) | — |

Les ajouts sont des propositions : la mission ne les contient pas. Les seuils de 25 % et 100 % du ROAS D7 se recalent sur la vraie courbe D7 → D30 dès 4 semaines de cohortes.
:::

### 3.5 À la main tout de suite, ou par le lot 3

Le lot 3 se construit à son heure, après le lot 1 validé et le lot 2. Jusque-là, tout se fait à la main avec les réglages ci-dessus. Le moteur tourne ensuite d'abord en simulation : chaque soir à 22 h, il écrit ce qu'il aurait fait, et tu compares avec ce que tu as fait. S'il est d'accord avec toi sur au moins 80 % des décisions pendant 7 jours, on passe en semi-automatique (une validation d'un clic chaque soir). L'automatique ne vient que si tu le décides, et toujours sous le plafond.

| Tâche | Tout de suite, à la main | Ce que fera le lot 3 |
|---|---|---|
| Comptes, vérifications, moyens de paiement, limites des régies | toi, une fois | — |
| Jetons et clés | tu les génères, Claude les pose | relus, jamais affichés |
| Créas | Claude les monte à partir des clips existants (aucune vidéo neuve), tu les relis | la fabrique : accroches de 3 s, entrées à l'épisode 2 ou 3, compilation, rappel, sous-titres dans une autre langue, nom et lien écrits seuls |
| Créer les campagnes, mettre les pubs en ligne | toi, dans le Gestionnaire de publicités, avec les réglages du § 3 | un « paquet pub prêt » (vidéo, textes, ciblage, lien, budget) et un bouton « Lancer » |
| Lire la dépense et les résultats | les tableaux des régies chaque soir, puis les ventes par campagne du hub | dépense lue chaque heure ; état par série, réseau, pays, campagne et créa |
| Couper, monter, mettre en pause | toi, d'après le § 3.4 | décisions proposées, filtrées par les garde-fous, puis exécutées ou simulées |
| Clôture du soir | tu relis tes chiffres | à 22 h, les 1 à 5 meilleures actions du lendemain, avec leur raison chiffrée, à valider d'un clic |
| Cockpit | le hub (ventes par campagne) | la section « Pub payante » du hub, multi-produit, SOSUITES présélectionné |

**Les garde-fous du lot 3**

*Sept garde-fous en dur, qu'aucun réglage ne lève :*
1. le mode simulation par défaut ;
2. le semi-automatique avant l'automatique ;
3. un plafond du jour que seul ton compte peut monter ;
4. une hausse de 30 % au plus en 24 h ;
5. une pause globale en un geste ;
6. aucune dépense sans clé posée par toi ;
7. la caisse de la pub séparée de celle de la production.

*Cinq ajouts proposés :*
1. une limite posée dans chaque régie, que le code ne peut pas monter ;
2. un changement de budget par 48 h au plus ;
3. la pause automatique en cas de signal cassé ;
4. aucune pub envoyée sans ses cases obligatoires ;
5. des jetons en lecture seule tant qu'on est en simulation.

---

## 4. Ce que ça change dans la production

| Sujet | Aujourd'hui | Ce que je recommande | Coût |
|---|---|---|---|
| **Langue de la nuit** | anglais. Cette nuit, un chantier fait passer la série de vendredi en VO française | **anglais par défaut, 7 nuits sur 7.** Vendredi en français si le chantier est prêt à temps (4e série du couloir français), puis retour à l'anglais dès samedi. Garder la possibilité de tourner une nuit en français : elle servira la bascule (2 nuits sur 7 si le français gagne) et les retournages. À valider par Alexandre · décision 1 | 0 |
| **Retournage en VO française** | n'existe pas | une série par semaine à partir du bilan de S2, si le couloir français tient : la meilleure série anglaise de la semaine (épisode 1 fini, mur atteint, achat à J+3 ; choisie à la main au début). Même scénario traduit, mêmes personnages, épisodes 1 à 5 par le même harness ; les épisodes 6 à 8 au premier achat, comme d'habitude | ≈ 7 $ de vidéo ; 15 à 20 $ tout compris (la nuit du 26/11 a coûté ≈ 15 $, plus ≈ 6 $ de réparations). **Ton accord est demandé** : À valider par Alexandre · décision 2 |
| **Doublage** | automatique en français, espagnol et portugais ; VO sous-titrée par défaut, VF au choix | garder tel quel. Le doublage sert au confort du spectateur, jamais aux pubs | ≈ 0,20 $ par série |
| **Lip sync** | aucun. Pilote d'un modèle libre en cours (LatentSync et MuseTalk sur GPU, verdict pas encore rendu) ; Kling ≈ 3 $ par série | rien par défaut. Seulement pour la version anglaise d'une série française qui atteint au moins 80 % au test de 48 h, puis pour l'espagnol, le portugais et l'allemand si le pilote libre passe | Kling ≈ 3 $ par série, ou quelques centimes en libre |
| **Sous-titres** | 13 langues | garder. Dans les pubs, sous-titres incrustés dans la langue de la pub | 0 |
| **Créas** | page des pubs de l'admin : pub du jour, extrait, version doublée | 6 créas par série payante, dans sa VO, montées par Claude et relues par toi (§ 3.1) ; plus tard, la fabrique du lot 3 | 0 (montage seul) |
| **Site** | prix en euros avec la TVA française ; pages légales WinHealth prêtes, pas encore en ligne | voir la liste juste après le tableau | 0 |
| **Comptes réseaux (posts gratuits)** | réglés en français, 0 abonné | voir la liste juste après le tableau | 0 |
| **Comptes de pub** | n'existent pas | Suisse, EUR, Europe/Zurich, limite Meta de 500 € (§ 3) | 0 |

**Ce qui change sur le site**
- Prix en dollars pour les Américains, avec l'« Adaptive Pricing » de Stripe. C'est un réglage de ton compte, à vérifier sur nos pages de paiement. À valider par Alexandre · décision 6.
- Un mur qui dit clairement « 19,99 € / semaine, résiliable à tout moment ».
- Les pages légales en ligne.
- Le Québec traité comme l'Europe pour le consentement avant d'y dépenser. Aujourd'hui, le code le traite comme les États-Unis.
- Les légendes que le site publie seul passées en anglais.

**Ce qui change sur les comptes réseaux** (le détail est dans l'onglet « Comptes réseaux », mis à jour le 27/11)
- Suivre le guide réseau par réseau : garder les 4 comptes et tout passer en anglais (une seule langue par compte).
- Les séries en VO française ne passent pas sur ces comptes : une voix française sur un compte anglais fait perdre la portée. Elles vivent dans le couloir payant français.
- Mettre en bio le lien de « The Silence Room » (\`/room\`) plutôt que celui de « Valmont » : avec la VO sous-titrée par défaut, Valmont parle français. \`/room\` existe (vérifié le 27/11 à 0 h 53).
- Un compte français à part se décide au bilan du mois, si le couloir français gagne.

---

## 5. Les risques, et comment les mesurer après 2 semaines

Classés du plus grave au moins grave. Les repères chiffrés sont des propositions, à recaler sur nos vrais chiffres.

| Risque | Ce qu'on mesure | Repère au bilan de S2 | Si ça ne va pas |
|---|---|---|---|
| **1. Un payeur coûte bien plus que ce qu'il rapporte vite** (le plus probable au début) | coût d'un payeur ; revenu net à 7 jours par payeur ; ROAS net à J7, par série et par couloir | ROAS net à J7 ≥ 25 % : on continue. En dessous, après 80 € et 7 jours, la série s'arrête dans ce couloir | changer d'accroche ou de série avant de changer de pays. Tester le prix de SOSUITES+ : 19,99 € par semaine est en haut du marché, où le prix le plus courant est 9,99 $ (décision à toi) |
| **2. Le mur convertit mal** (prix en euros, abonnement cher) | arrivées au mur, puis paiements lancés, puis achats | au moins 2 % d'achat au mur (hypothèse de départ : 3 à 5 %) | regarder le mur (devise, prix, texte) avant d'accuser la pub |
| **3. Les pubs n'accrochent pas** | part des vues à 3 s (Meta) ou à 2 s (TikTok) ; coût d'un clic ; coût d'un épisode 1 lancé | accroche ≥ 22 % ; prix des 1 000 vues proche des hypothèses (États-Unis 12 à 22 $, France 5 à 10 $) | un lot de créas neuves (accroches). Au-delà de 22 $ les 1 000 vues aux États-Unis, la cause probable est le flot de séries IA |
| **4. Les voix IA rebutent en France** (73 % disent les rejeter, selon un sondage commandé par des comédiens de doublage, donc orienté) | taux de clic et part de l'épisode 1 fini, en français et en anglais, à créa comparable | le français fait au moins 70 % de l'anglais | des accroches sans voix au début (un visage, un texte), puis on mesure à nouveau |
| **5. Le signal se perd** (bandeau de cookies en Europe, panne) | achats Stripe du couloir comparés aux achats vus par Meta ; note de correspondance de Meta | au moins 50 % des achats français visibles chez Meta, 100 % aux États-Unis ; note de 6 sur 10 au moins | optimiser plus longtemps sur le mur ; pause automatique « signal cassé » |
| **6. Les créas s'usent, ou Meta les écarte** | fréquence ; taux de clic sur 3 jours ; vues par créa | fréquence < 2,3 ; taux de clic qui ne perd pas 25 % en 3 jours ; au moins 500 vues en 3 jours | une créa neuve du type qui manque |
| **7. Pub refusée ou compte restreint** (IA, contenus choquants, abonnement) | refus et alertes du compte | zéro refus | pause, relecture des règles, case IA vérifiée |
| **8. Les chiffres de marché sont fragiles** (les cabinets se contredisent) | nos propres chiffres | hypothèses du moteur remplacées après 30 achats | — |
| **9. TikTok garde nos posts gratuits en Suisse** | part de spectateurs américains après 30 vidéos en anglais | au moins 15 % (repère du guide réseau) | un 2e compte tenu par une vraie personne aux États-Unis, jamais par VPN |

### La fiche du bilan à 2 semaines, à remplir pour chaque couloir

| Mesure | Hypothèse, États-Unis | Hypothèse, France | Réel, États-Unis | Réel, France |
|---|---|---|---|---|
| Dépense | 420 € | 210 € | | |
| Prix des 1 000 vues (Meta) | 16 $ | 7 $ | | |
| Taux de clic | 1,5 % | 1,5 % | | |
| Clic → épisode 1 lancé | 75 % | 75 % | | |
| Coût d'une arrivée au mur | 3 à 4 € | ≈ 2 € | | |
| Achat au mur | 3 à 5 % | 3 à 5 % | | |
| Payeurs | 3 à 10 | 3 à 10 | | |
| Coût d'un payeur | ≈ 57 $ | ≈ 25 $ | | |
| Revenu net à 7 jours par payeur | ≈ 10 € | ≈ 7 € | | |
| Part des achats vus par la régie | ≈ 100 % | 50 à 65 % | | |

**Ce que 2 semaines ne disent pas encore**
- **La rentabilité fiable** : il faut un mois de cohortes, c'est-à-dire de groupes de payeurs suivis depuis leur jour d'arrivée.
- **Le verdict sur la langue.** La règle de bascule demande deux semaines de suite au-dessus d'un minimum : 20 payeurs ou 300 € dépensés par couloir. Le couloir français atteint ce minimum en S3, donc le premier verdict tombe à la fin de S4.
- **Le bilan de S2 sert donc à choisir les créas et les séries, et à vérifier que le mur et le signal marchent.** Le bilan de S4 décide de la langue et du lip sync.

:::details Ce qui reste incertain (campagnes.md § 14)
- Les chiffres de coût (impressions, clics, murs) viennent de relevés de tiers ou sont des hypothèses : aucune pub SOSUITES n'a encore tourné.
- Les minimums de budget de TikTok (20 $ par groupe, 50 $ par campagne) et de Google (10 × CPA, 100 $ par jour) viennent de leurs pages d'aide citées par des guides : à relire dans chaque compte, en euros.
- La règle de 50 conversions par semaine pour sortir de l'apprentissage est une règle d'usage, pas un texte de Meta ou de TikTok.
- L'étiquette IA de TikTok : le texte des règles de pub lu le 24/11 (mis à jour en novembre 2026) la rend obligatoire pour un contenu entièrement fait par IA. La date exacte de la règle n'a pas été confirmée par une page de TikTok.
- Le traitement exact de la TVA suisse par Meta et Google (numéro CHE, autoliquidation) n'est écrit nulle part dans leurs pages lues : à confirmer sur la première facture et avec la fiduciaire.
- Le portail des développeurs de TikTok (page à JavaScript) n'a pas pu être lu : la limite d'âge des événements et les codes de réponse sont à relire à la main au branchement.
- Le lot 2 n'est pas fusionné : tout ce document suppose qu'il le sera tel que construit le 24/11.
:::

---

## Ce que j'attends de toi

1. À valider par Alexandre · **La recommandation** : l'anglais par défaut pour les séries du jour après vendredi ; le couloir français en VO française à 15 € par jour dès S1.
2. À valider par Alexandre · **Les retournages en VO française** : un par semaine à partir du bilan de S2, à 15 à 20 $ l'un.
3. À valider par Alexandre · **Les plafonds** : 45 € par jour, puis 90 € ; 1 800 € pour le mois 1 ; 500 € de limite chez Meta.
4. À valider par Alexandre · **Les seuils ajoutés du § 3.4** : les planchers, et la coupe jugée à 7 jours sur la série, en semi-automatique.
5. À valider par Alexandre · **La devise EUR** pour les trois comptes de pub. CHF seulement si la comptabilité de WinHealth l'exige ; jamais USD tant que Stripe vend en euros.
6. À valider par Alexandre · **Les prix en dollars pour les Américains** : Adaptive Pricing, un réglage de ton compte Stripe.
7. À valider par Alexandre · **Les deux règles d'Europe** :
   - rien vers TikTok et Google depuis l'Europe tant que le bandeau ne les nomme pas ;
   - un refus dans le bandeau bloque aussi un visiteur des États-Unis.
8. À valider par Alexandre · **Les premières séries payantes** : « The Silence Room » aux États-Unis, après ses 5 répliques refaites ; « Le Contrat Valmont » en France.
9. À valider par Alexandre · **Le test de 48 h** (VO française sous-titrée vers les États-Unis, 40 €) en S3.
10. À valider par Alexandre · **Le calendrier** : les comptes et les vérifications tout de suite, le premier euro au plus tôt le 4 janvier 2027.

---

## Sources principales

Le détail et toutes les sources sont dans \`marche.md\` (§ Sources) et \`campagnes.md\` (§ Sources).

**Marché et concurrence**
- Media Partners Asia, « Micro-Drama Economy » n° 2 (26/11/2026) : https://www.screendaily.com/news/microdrama-revenues-hit-20bn-in-2026-but-profits-remain-elusive-outside-china/5222807.article
- Sensor Tower, applis de drama aux États-Unis (23/11/2026) : https://ppc.land/ads-drive-68-of-us-short-drama-app-downloads-sensor-tower-finds/
- DataEye, 1er semestre 2026 : https://eu.36kr.com/en/p/3923212244424320
- Diandian, VO contre doublage, via Sohu : https://m.sohu.com/a/1012468436_121752158 ; et TMTPost : https://news.pedaily.cn/202611/571620.shtml
- Europe Business News, la France en 2026 : https://europe-business-news.com/22/08/2026/micro-drama-series-verticales-france-2026/
- RevenueCat, conversion et revenu par payeur : https://www.revenuecat.com/blog/growth/short-drama-mobile-acquisition-monetization

**Prix de la pub et préférences du public**
- Prix Meta par pays : https://adculator.com/benchmarks/facebook-cpm-by-country/
- Ifop, VF contre VOST : https://www.ifop.com/wp-content/uploads/2025/05/121553_rapport.pdf

**Règles des régies**
- Meta, campagnes Advantage+ : https://developers.facebook.com/documentation/ads-commerce/marketing-api/advantage-campaigns.md
- TikTok, mention IA : https://ads.tiktok.com/resources/help/article/add-disclaimers-to-ads
- Google, Demand Gen : https://services.google.com/fh/files/misc/youtube_demand_gen_for_retail_best_practices.pdf
- Stripe, Adaptive Pricing : https://docs.stripe.com/payments/checkout/adaptive-pricing

:::details Les sources du volet campagnes (campagnes.md, lues le 27/11/2026 sauf mention)
- Meta, critères des campagnes Advantage+ (ventes) : https://developers.facebook.com/documentation/ads-commerce/marketing-api/advantage-campaigns.md
- Meta, niveaux d'accès de l'API Marketing (renommés le 4/05/2026) : https://developers.meta.com/blog/updates-to-ads-management-standard-access-feature/ et https://developers.facebook.com/docs/marketing-api/get-started/authorization
- Meta, règles de pub (contenus choquants, abonnements, IA) : https://transparency.meta.com/policies/ad-standards/
- Meta, conversions personnalisées et faible volume d'achats : https://www.jonloomer.com/qvt/optimize-custom-conversion/
- Meta, nombre et diversité des créas en 2026 : https://theoptimizer.io/blog/how-to-test-ad-creatives-on-meta-after-the-andromeda-update-2026-playbook
- Coût des 1 000 vues par pays, 2026 : https://adligator.com/blog/meta-ads-cpm-by-country-benchmarks et https://paceads.com/research/meta-ads-statistics-2026
- TikTok, Smart+ (mise à jour d'octobre 2026) : https://ads.tiktok.com/resources/help/article/about-updates-to-smart-plus
- TikTok, minimums de budget : https://soku.ai/blog/tiktok-ads-cost et https://www.relevantaudience.com/tiktok-ads/tiktok-q5-2026-playbooks-cpm-smart-plus-budgets/
- TikTok, case « contenu généré par IA » : https://ads.tiktok.com/resources/help/article/add-disclaimers-to-ads et https://ads.tiktok.com/help/article/tiktok-ads-policy-misleading-and-false-content (lue le 24/11)
- TikTok, TVA suisse (mai 2026) : https://ads.tiktok.com/help/article/switzerland-vat?lang=en
- TikTok, Spark Ads et identités : https://ads.tiktok.com/resources/help/article/spark-ads
- Google, Demand Gen (budget de 10 × CPA cible, 100 $ par jour) : https://services.google.com/fh/files/misc/youtube_demand_gen_for_retail_best_practices.pdf
- Google, accès à l'API Google Ads en 2026 : https://developers.google.com/ads/blog/posts/2026/02/an-update-on-google-ads-api-developer et https://developers.google.com/ads/blog/posts/2026/09/new-onboarding-experience-for-google-ads-api
- Stripe, Adaptive Pricing : https://docs.stripe.com/payments/checkout/adaptive-pricing et https://support.stripe.com/questions/adaptive-pricing
- Micro-séries, poids de la pub (Sensor Tower, 23/11/2026) : https://ppc.land/ads-drive-68-of-us-short-drama-app-downloads-sensor-tower-finds/
- Micro-séries, recettes de créas : https://mobidictum.com/short-drama-app-marketing-in-2026/ , https://mintec.co/blog/microdrama-ads-playbook/ , https://www.growthtrait.com/en/blog/short-drama-ads
- Micro-séries, économie (part du marketing chez ReelShort, estimations) : https://thefeararchitect.substack.com/p/the-microdrama-race-was-never-about , https://eshap.substack.com/p/micodramas-are-a-tiny-part-of-the , https://www.krea.ai/blog/the-rise-of-microdramas
:::
`,_e=`# Les comptes « MAXIMUM » : le média MAXIMUM LIVE

:::alerte Décidé par Alexandre le 10/12/2026
Les comptes s'appellent **« MAXIMUM »** ; si un réseau refuse ce nom, **« MAXIMUM LIVE »**. Identifiant **maximum_live** partout (Facebook refuse le tiret bas : **maximumlive**). Le média s'appelle **MAXIMUM LIVE** : les alertes voyage en vidéo, publiées automatiquement par le moteur LIVE. Slogan : **« Partez informé. »** / **« Travel informed. »** Les pubs de Maximum partent des mêmes comptes.
:::

## Qui est qui

- **Maximum Insurance** : l'assureur. Il signe le site, les contrats et les pubs. Il n'apparaît jamais dans une vidéo LIVE, sauf en signature (« par Maximum Insurance »).
- **MAXIMUM** : l'app (« Maximum » dans les stores) et les comptes réseaux.
- **MAXIMUM LIVE** : le média, c'est-à-dire les vidéos d'alertes (incidents sur place, grèves, vols, météo, séismes, frontières). Ce n'est pas un compte de plus, mais ce qui paraît sur les comptes MAXIMUM, avec le hashtag #MaximumLive. Sur le site et dans l'app, le curseur s'appelle « Carte | LIVE ».
- **Une vidéo LIVE ne contient ni prix ni garantie.** Les pubs restent des pubs.

## Dans quel ordre, et sur quel appareil

| # | Réseau | Où le créer | Pourquoi là |
|---|---|---|---|
| 1 | **Facebook** (Page) | **Ordinateur** : Meta Business Suite, portefeuille Proplace | Instagram se relie à la Page : elle passe en premier. Les pubs partent de la Page. |
| 2 | **Instagram** | **Téléphone** : app Instagram | Le passage en compte professionnel et les liens de bio se font mieux dans l'app. |
| 3 | **TikTok** | **Téléphone** : app TikTok | Le compte se crée dans l'app, puis passe en « compte Business ». |
| 4 | **YouTube** | **Ordinateur** : YouTube Studio | Le cadrage de la bannière (aperçu télé, ordinateur, téléphone) ne se fait qu'à l'ordinateur. |
| 5 | **X** | **Ordinateur** (ou téléphone) : x.com | La bannière se cadre mieux à l'ordinateur. |
| — | **LinkedIn** | Rien à créer | Le profil de Charles : 2 à 4 vidéos LIVE choisies par semaine, à sa manière. |

## Le même partout

| | Facebook | Instagram | TikTok | YouTube | X |
|---|---|---|---|---|---|
| Nom | MAXIMUM (sinon MAXIMUM LIVE) | MAXIMUM | MAXIMUM | MAXIMUM | MAXIMUM |
| Identifiant | facebook.com/maximumlive | @maximum_live | @maximum_live | @maximum_live | @maximum_live |
| Bio | Intro (95 signes sur 101) | 4 lignes (142 sur 150) | 69 sur 80 | Description FR + EN | 149 sur 160 |
| Photo de profil | La croix, 1080×1080 | La croix, 1080×1080 | La croix, 1080×1080 | La croix, 800×800 | La croix, 1080×1080 |
| Bannière | Couverture 1640×624 | Pas de bannière | Pas de bannière | 2560×1440 | 1500×500 |
| Liens | maximum-insurance.com | Assurance voyage + App gratuite | maximum-insurance.com | Assurance voyage + App gratuite | maximum-insurance.com |
| Catégorie | Média / site d'actualités, puis Entreprise de voyage | Média d'actualités | Actualités (compte Business) | — | Média et actualités |

**Identifiant déjà pris ?** Prends maximum.live (sauf sur X, qui refuse le point : maximumlive), sinon maximumlive. Garde le même identifiant sur tous les réseaux. Les deux liens : https://maximum-insurance.com (« Assurance voyage ») et https://maximum-insurance.com/app-gratuite (« App gratuite »).

**Facebook refuse le nom « MAXIMUM »** (tout en majuscules, ou nom déjà pris) ? Mets « MAXIMUM LIVE », sinon « Maximum Live ».

## Les textes, à copier

### Facebook · Intro

\`\`\`
MAXIMUM LIVE : les alertes voyage en vidéo, chaque jour. Partez informé. Par Maximum Insurance.
\`\`\`

### Facebook · Présentation (« À propos »)

\`\`\`
MAXIMUM LIVE : les alertes voyage en vidéo, chaque jour. Incidents sur place, grèves, vols perturbés, météo extrême, séismes, frontières et formalités : ce qui se passe là où vous allez, en 30 secondes, en français et en anglais. Partez informé. La Tour de Contrôle des voyageurs, par Maximum Insurance (WinHealth Group SA, Genève).

MAXIMUM LIVE: travel alerts on video, every day. On-the-ground incidents, strikes, flight disruption, extreme weather, earthquakes, borders and entry rules: what's happening where you're going, in 30 seconds, in French and English. Travel informed. By Maximum Insurance.
\`\`\`

### Instagram · Bio

\`\`\`
MAXIMUM LIVE · Partez informé.
Alertes voyage en vidéo, chaque jour 🌍
Incidents · grèves · vols · météo
App gratuite 👇 par Maximum Insurance
\`\`\`

### TikTok · Bio

\`\`\`
MAXIMUM LIVE · Partez informé 🌍 Alertes voyage en vidéo, chaque jour
\`\`\`

### X · Bio

\`\`\`
MAXIMUM LIVE · Partez informé. Alertes voyage en vidéo : incidents sur place, grèves, vols, météo, séismes, frontières. FR/EN · par Maximum Insurance
\`\`\`

### YouTube · Description

\`\`\`
MAXIMUM LIVE : les alertes voyage en vidéo, chaque jour. Incidents sur place, grèves, vols perturbés, météo extrême, séismes, frontières et formalités : ce qui se passe là où vous allez, en 30 secondes, en français et en anglais. Partez informé. La Tour de Contrôle des voyageurs, par Maximum Insurance (WinHealth Group SA, Genève).

MAXIMUM LIVE: travel alerts on video, every day. On-the-ground incidents, strikes, flight disruption, extreme weather, earthquakes, borders and entry rules: what's happening where you're going, in 30 seconds, in French and English. Travel informed. By Maximum Insurance.

https://maximum-insurance.com
\`\`\`

## Les images

Elles sont dans les visuels de ce kit, à télécharger. Charte du site v7 : fond #141211, croix rouge #ec3013 aux coins arrondis, Inter et Inter Tight.

- **Photo de profil** : la croix blanche sur fond rouge, aux proportions de l'icône de l'appli. 1080×1080 pour Facebook, Instagram, TikTok et X ; 800×800 pour YouTube.
- **Bannières** (couverture Facebook 1640×624, bannière YouTube 2560×1440, bannière X 1500×500), au style du site : le dégradé rouge du haut de page, le planisphère de l'app aux couleurs des vrais niveaux de risque, avec des points LIVE qui rayonnent ; la pastille « LIVE » et « Alertes voyage en vidéo · FR / EN » ; « MAXIMUM ✚ LIVE » ; « Partez informé. Travel informed. » en Inter Tight ; les pastilles « Incidents sur place », « Grèves », « Vols perturbés », « Météo extrême », « Séismes », « Frontières » ; @maximum_live · maximum-insurance.com. Le texte tient dans la zone visible sur téléphone.

## Publier : le moteur LIVE, sans geste chaque semaine

- **Rien à programmer à la main.** Le moteur LIVE (en préparation, sa maquette est validée d'abord) publiera en continu : chaque événement de la carte (alerte pays, grève, vol perturbé, séisme, météo extrême, frontière) deviendra une vidéo de 20 à 40 secondes, en français ou en anglais. Elle portera un bandeau rouge, la voix et l'heure de l'événement. Le moteur choisira les plus fortes pour chaque réseau, à son rythme. Le même flux reprend les posts déjà prévus (une fiche pays ou une alerte par jour avec les cartes du site, l'app gratuite) et les séries : arnaques, lois qui surprennent, coût d'un rapatriement, pays où les avis officiels divergent, règles d'entrée. Les jours calmes, il reste toujours un sujet utile. D'ici là, les comptes peuvent rester vides.
- **Ton seul geste** : brancher chaque compte une fois (les connexions), quand Claude te le demande.
- **Les sujets sensibles** (attentat, catastrophe avec victimes, changement de niveau) partent comme le reste, au même format : des faits sourcés et datés, avec leur source officielle.
- **L'étiquette IA** sur chaque vidéo faite avec l'IA (Instagram, TikTok, YouTube).
`;function A(e,s="#1F4E79"){const a=String(e||"?").replace(/[^A-Za-z0-9]/g,"").slice(0,2).toUpperCase()||"?",t=a.length===1?58:48,r=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice"><rect width="120" height="120" fill="${s}"/><text x="60" y="78" font-family="Arial Black,Arial,sans-serif" font-size="${t}" font-weight="900" fill="#fff" text-anchor="middle">${a}</text></svg>`;return`data:image/svg+xml;charset=utf-8,${encodeURIComponent(r)}`}function De(){if(typeof document>"u"||document.getElementById("pp-brand-card-fonts"))return;const e=document.createElement("link");e.id="pp-brand-card-fonts",e.rel="stylesheet",e.href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=IBM+Plex+Mono:wght@600;700&family=Inter:wght@400;500;600;700;800;900&display=swap",document.head.appendChild(e)}const D=[{id:"t-g",label:"Vert",bg:"#0E8A4F",fg:"#ffffff",bandBg:"#ffffff",bandFg:"#0B1220",muted:"rgba(255,255,255,.78)",arrow:"#0E8A4F"},{id:"t-k",label:"Noir",bg:"#0B1220",fg:"#ffffff",bandBg:"#ffffff",bandFg:"#0B1220",muted:"rgba(255,255,255,.72)",arrow:"#0E8A4F"},{id:"t-w",label:"Blanc",bg:"#ffffff",fg:"#0B1220",bandBg:"#F2F6F9",bandFg:"#0B1220",muted:"rgba(11,18,32,.62)",arrow:"#0E8A4F"}];function ie(e){return D.find(s=>s.id===e)||D[1]}const G="/meeting/brand/maximum-insurance-logo-white.png",re="/meeting/brand/maximum-insurance-logo-white.svg";function oe(e,s){return{backgroundColor:e,backgroundImage:`linear-gradient(45deg,${s} 25%,transparent 25%),linear-gradient(-45deg,${s} 25%,transparent 25%),linear-gradient(45deg,transparent 75%,${s} 75%),linear-gradient(-45deg,transparent 75%,${s} 75%)`,backgroundSize:"16px 16px",backgroundPosition:"0 0,0 8px,8px -8px,-8px 0"}}const le=oe("#ffffff","#e2e8f0"),ue=oe("#1e293b","#334155");function Ge({url:e,label:s,dark:a,onOpen:t}){const[r,i]=c.useState(!1),[l,o]=c.useState(!1),d={...a?ue:le,width:l?112:200,height:l?196:124,flexShrink:0,borderRadius:6,border:"1px solid #e2e8f0",display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",padding:4,boxSizing:"border-box"};return r?n.jsx("div",{style:{...d,color:"#94a3b8",fontSize:11.5,fontWeight:600},children:"Aperçu indisponible"}):n.jsx("button",{type:"button",onClick:()=>t&&t({type:"img",url:e,label:s,checker:!0,dark:!!a}),title:"Voir en grand","aria-label":`Voir en grand : ${s||e}`,style:{...d,cursor:"zoom-in"},children:n.jsx("img",{src:e,alt:s||"",loading:"lazy",onLoad:u=>o(u.currentTarget.naturalHeight>u.currentTarget.naturalWidth*1.2),onError:()=>i(!0),style:{maxWidth:"100%",maxHeight:"100%",objectFit:"contain",display:"block"}})})}async function O(e,s){const a=s||String(e).split("/").pop()||"logo.png";try{const t=await fetch(e);if(!t.ok)throw new Error(String(t.status));const r=await t.blob(),i=URL.createObjectURL(r),l=document.createElement("a");l.href=i,l.download=a,document.body.appendChild(l),l.click(),l.remove(),setTimeout(()=>URL.revokeObjectURL(i),2e3)}catch{const t=document.createElement("a");t.href=e,t.download=a,t.target="_blank",t.rel="noreferrer",document.body.appendChild(t),t.click(),t.remove()}}const ze=[{id:"overview",label:"🎯 Positionnement"},{id:"colors",label:"🎨 Couleurs"},{id:"logo",label:"🖼 Logo & assets"},{id:"voice",label:"✍️ Voix & formules"},{id:"templates",label:"📐 Templates posts"},{id:"offer",label:"💎 Offre & UVP"}],_={"maximum-insurance":{name:"Maximum Insurance",short:"MI",site:"https://maximum-insurance.com",tagline:{fr:"L'assurance voyage des dirigeants.",en:"Travel insurance for leaders."},subtagline:{fr:"Assureur suisse depuis 1921. 24/7 dans le monde entier.",en:"Swiss insurer since 1921. 24/7, worldwide."},positioning:{fr:["Assurance voyage / mobilité corporate premium pour dirigeants, cadres et collaborateurs en déplacement.","Pas une carte bancaire, pas une mutuelle : une police Swiss (TSM) + réseau AXA Assistance + crise GardaWorld.","Preuve en live : indice de risque 207 pays chaque matin (State Dept.), cartes, rapatriement constaté, fiche pays.","Canal : direct B2C dirigeants + courtiers (20 % commission) + partenaires co-brandés."],en:["Premium corporate travel / mobility insurance for leaders and mobile teams.","Not a bank card perk, not a health mutual: Swiss policy (TSM) + AXA Assistance + GardaWorld crisis.","Live proof: 207-country risk index every morning (State Dept.), maps, observed repatriation costs.","Channels: direct to leaders + brokers (20% commission) + co-branded partners."]},uvp:{fr:["Couverture hors pays de résidence, attestatation visa Schengen acceptée.","Frais médicaux d'urgence jusqu'à 1 500 000 CHF/EUR/USD · évacuation & rapatriement illimités.","Ligne unique 24/7 · paiement direct hôpital (TSM/AXA).","VIP Extreme : annulation 20 000 CHF + gestion de crise + K&R (éligibilité).","Logiciel de suivi GardaWorld inclus, sans frais additionnels pour l'entreprise."],en:["Cover outside country of residence · nominative certificate accepted for Schengen visas.","Emergency medical up to CHF/EUR/USD 1,500,000 · unlimited evacuation & repatriation.","Single 24/7 line · hospital direct payment (TSM/AXA).","VIP Extreme: CHF 20,000 cancellation + crisis management + K&R (eligibility).","GardaWorld tracking software included at no extra cost to the company."]},colors:[{name:"Accent / CTA",hex:"#ec3013",role:"Rouge brand — boutons, + logo, urgence, LIVE"},{name:"Accent 2",hex:"#e15b47",role:"Rouge secondaire / hover"},{name:"Ink / Texte",hex:"#201e1d",role:"Encre principale — titres, bandeaux bas"},{name:"Fond",hex:"#f3f2f2",role:"Fond page (warm gray)"},{name:"Surface",hex:"#eae9e9",role:"Cartes, surfaces secondaires"},{name:"Blanc brand",hex:"#f3f2f2",role:"Texte sur fond sombre / niveau"},{name:"Ambre focus",hex:"#b45309",role:"COUNTRY FOCUS (distinct du LIVE rouge)"},{name:"Niveau 1",hex:"#514d4a",role:"Exercise Normal Precautions"},{name:"Niveau 2",hex:"#7d7873",role:"Exercise Increased Caution"},{name:"Niveau 3",hex:"#ec3013",role:"Reconsider Travel"},{name:"Niveau 4",hex:"#ae1800",role:"Do Not Travel"}],fonts:[{name:"Archivo",weight:"400 / 600 / 800",use:"Titres + corps (unique). Jamais serif."}],logoMark:"MAXIMUM[+] INSURANCE — le + est un carré rouge #ec3013 avec croix blanche. Télécharger ci-dessous en PNG ou SVG, fond blanc #ffffff.",assets:[{label:"Logo signature — fond blanc (PNG)",url:G,downloadName:"maximum-insurance-logo-fond-blanc.png",note:"Wordmark officiel sur fond #ffffff — email, deck, docs, signature"},{label:"Logo signature — fond blanc (SVG)",url:re,downloadName:"maximum-insurance-logo-fond-blanc.svg",note:"Même wordmark vectoriel, fond blanc — Figma / print"},{label:"Logo wordmark (SVG, fond transparent)",url:"https://maximum-insurance.com/assets/logo.svg",note:"Source of truth — fond transparent, ink #201e1d + croix + centrée"},{label:"Logo X / Twitter 250×250",url:"https://maximum-insurance.com/assets/logo-twitter-250.png",note:"Carré fond noir — avatar profil X (PNG)"},{label:"Carte de visite — Charles Busson",url:"https://maximum-insurance.com/assets/carte-visite-charles.png",note:"CEO · +41 22 736 76 76 · cbusson@maximum-insurance.com · 1050×600"},{label:"Site (homepage)",url:"https://maximum-insurance.com/",note:"Hero, brandbar, Twitter embed, packs"},{label:"Indice / Alertes",url:"https://maximum-insurance.com/alertes?lang=en",note:"Carte monde + niveaux 1–4 + journal"},{label:"API carte post (risk)",url:"https://maximum-insurance.com/social/carte/bahrein.png?lang=en&kind=risk&avant=2&apres=3",note:"1200×675 — RISK LEVEL CHANGE (FROM → TO + libellé officiel)"},{label:"API carte post (event)",url:"https://maximum-insurance.com/social/carte/chine.png?lang=en&kind=event&event=Flood&lat=35.59&lon=109.30",note:"1200×675 — LIVE EVENT (titre sans doublon pays)"},{label:"API carte post (zoom)",url:"https://maximum-insurance.com/social/carte/kenya.png?lang=en&kind=zoom",note:"1200×675 — COUNTRY FOCUS (un seul niveau, bandeau ambre)"},{label:"Avis clients",url:"https://maximum-insurance.com/avis",note:"Carrousel + page /avis (même base que Trust cockpit)"},{label:"Urgence 24/7",url:"tel:+41228194466",note:"+41 22 819 44 66 · operations@tsm-assistance.com"},{label:"MAXIMUM LIVE · photo de profil (PNG 1080×1080)",url:"/meeting/brand/maximum-live-avatar-1080.png",downloadName:"maximum-live-avatar-1080.png",note:"Facebook, Instagram, TikTok, X : la croix blanche sur fond rouge #ec3013, comme l’icône de l’appli"},{label:"MAXIMUM LIVE · photo de profil YouTube (PNG 800×800)",url:"/meeting/brand/maximum-live-avatar-youtube-800.png",downloadName:"maximum-live-avatar-youtube-800.png",note:"Le format conseillé par YouTube"},{label:"MAXIMUM LIVE · couverture Facebook (PNG 1640×624)",url:"/meeting/brand/maximum-live-couverture-facebook-1640x624.png",downloadName:"maximum-live-couverture-facebook-1640x624.png",note:"Le texte tient dans la bande centrale visible sur téléphone"},{label:"MAXIMUM LIVE · bannière YouTube (PNG 2560×1440)",url:"/meeting/brand/maximum-live-banniere-youtube-2560x1440.png",downloadName:"maximum-live-banniere-youtube-2560x1440.png",note:"Le texte tient dans la zone visible partout (1546×423 au centre)"},{label:"MAXIMUM LIVE · bannière X (PNG 1500×500)",url:"/meeting/brand/maximum-live-banniere-x-1500x500.png",downloadName:"maximum-live-banniere-x-1500x500.png",note:"Le texte tient dans la bande centrale que X garde au téléphone"}],keyPhrases:{fr:["L'assurance voyage des dirigeants.","Assureur suisse depuis 1921. 24/7 dans le monde entier.","En partenariat avec TSM Compagnie d'Assurances — réseau AXA Assistance (40 000 prestataires) — GardaWorld.","Au-delà du niveau 3, la plupart des assurances voyage et des garanties de cartes peuvent exclure la zone.","Le niveau officiel de 207 pays est relevé chaque matin à 06:20.","Attestation nominative TSM acceptée pour les visas, y compris Schengen.","Logiciel de suivi accessible 24/24 et sans frais additionnels pour votre entreprise.","Jamais « gratuit et à vie » — toujours la formulation logicielle ci-dessus."],en:["Travel insurance for leaders.","Swiss insurer since 1921. 24/7, worldwide.","In partnership with TSM Compagnie d'Assurances — AXA Assistance (40,000 providers) — GardaWorld.","From level 3 up, most travel policies and bank card guarantees can exclude the destination.","The official level of 207 countries is checked every morning at 06:20.","Nominative TSM certificate accepted for visa applications, including Schengen.","Tracking software available 24/7, at no additional cost to your company.","Never “free forever” — always the software wording above."]},doDont:{do:["Rouge #ec3013 pour CTA / urgence / LIVE uniquement — pas en fond de page entier.","Archivo Black (800) pour titres ; corps lisible, phrases courtes.","Toujours ancrer un post risque dans un chiffre officiel (niveau X/4, source State Dept.).","Lien vers la fiche pays ou /alertes dans le corps du post (pas seulement en image).","EN pour X/LinkedIn inbound MI (audience international duty-of-care).","Séparer clairement les 3 templates : RISK (flèche 2→3) · LIVE (pin) · COUNTRY FOCUS (ambre)."],dont:["Pas de violet / purple (ce n'est pas la charte MI — c'était un essai abandonné).","Pas d'emoji dans les images générées (Pillow ne les rend pas) — pictos vectoriels.","Pas de « gratuit et à vie » / « free forever ».","Pas d'invention de niveau ou de coût de rapatriement — source site uniquement.","Pas de mélange LIVE EVENT (rouge) et COUNTRY FOCUS (ambre) sur le même visuel.","Pas de logo déformé, ni de + rouge hors carré."]},templatesIntro:{fr:"Clique une image pour l’agrandir. Ce sont de VRAIES cartes 1200×675 servies en live par maximum-insurance.com (Pillow, 3 intentions).",en:"Click an image to enlarge. These are REAL 1200×675 cards served live by maximum-insurance.com (Pillow, 3 intents)."},templates:[{id:"risk",title:"RISK LEVEL CHANGE",band:"#7f1d1d",picto:"△ alerte",what:"Un pays change de niveau officiel (ex. 2 → 3). Flèche FROM / TO + libellé « Reconsider Travel ».",when:"Chaque matin s'il y a un mouvement confirmé (API /api/social/du-jour).",copyHook:"Level X/4 → Y/4. Beyond level 3, cover can drop.",urlHint:"https://maximum-insurance.com/social/carte/{slug}.png?lang=en&kind=risk&avant=X&apres=Y",formats:"1200×675 (X / LinkedIn paysage)",previews:[{label:"Exemple live · Bahreïn 2 → 3",url:"https://maximum-insurance.com/social/carte/bahrein.png?lang=en&kind=risk&avant=2&apres=3"}]},{id:"event",title:"LIVE EVENT",band:"#ec3013",picto:"◎ cible",what:"Catastrophe / alerte terrain en cours. Titre event (Flood China) + pin sur silhouette = ICI.",when:"Event live le plus grave du feed (GDACS / alertes), anti-repeat.",copyHook:"LIVE · Flood China. Pin = event location. Level N/4.",urlHint:"https://maximum-insurance.com/social/carte/{slug}.png?lang=en&kind=event&event=…&lat=&lon=",formats:"1200×675 (X / LinkedIn paysage)",previews:[{label:"Exemple live · Flood China",url:"https://maximum-insurance.com/social/carte/chine.png?lang=en&kind=event&event=Flood&lat=35.59&lon=109.30"}]},{id:"zoom",title:"COUNTRY FOCUS",band:"#b45309",picto:"🔍 loupe",what:"Plongée pays niveau 3–4 avec signal terrain < 3 mois. Bandeau ambre (pas violet).",when:"3e post du jour — anti-repeat, pays élevé + actu récente.",copyHook:"COUNTRY FOCUS · Kenya · Level 3/4 · observed repatriation.",urlHint:"https://maximum-insurance.com/social/carte/{slug}.png?lang=en&kind=zoom",formats:"1200×675 (X / LinkedIn paysage)",previews:[{label:"Exemple live · Kenya",url:"https://maximum-insurance.com/social/carte/kenya.png?lang=en&kind=zoom"}]}],packs:[{name:"Pack VIP",price:"990 € / an · 99 € / mois",commission:"+198 € courtier",pitch:"La protection complète pour voyager sereinement."},{name:"Pack VIP Extreme",price:"2 290 € / an · 229 € / mois",commission:"+458 € courtier",pitch:"Bouclier absolu : annulation 20 000 CHF, gestion de crise et K&R."}],partners:["TSM Compagnie d'Assurances (Suisse, 1921) — police collective 20 00 479","AXA Assistance — 40 000 prestataires / hôpitaux","GardaWorld Travel Security — enregistrement & crise"],emergency:{phone:"+41 22 819 44 66",email:"operations@tsm-assistance.com"},socialTone:{fr:"Sobre, factuel, utile. On montre un chiffre officiel, on dit ce que ça change pour la couverture, on renvoie à la fiche. Pas de clickbait, pas de panique gratuite.",en:"Sober, factual, useful. Show an official figure, say what it changes for cover, link the brief. No clickbait, no free panic."},guide:{intro:"Les comptes « MAXIMUM » à créer (Facebook, Instagram, TikTok, YouTube, X), dans l'ordre, avec l'appareil, le nom, l'identifiant maximum_live, la bio et la bannière. Ils portent le média MAXIMUM LIVE, les alertes voyage en vidéo (« Partez informé. »), et les pubs de Maximum en partent.",tabs:[{id:"comptes",label:"Comptes MAXIMUM",md:_e}]}},proplace:{name:"Proplace",short:"Proplace",site:"https://proplace.co",tagline:{fr:"Du signal à la signature.",en:"From Signal to Signature."},subtagline:{fr:"Voici Stan, votre Corporate Developer augmenté par l'IA. Actualités M&A & levées quotidiennes · analyses · research — France & Europe.",en:"Meet Stan, Your AI Corporate Developer. Daily M&A & fundraising intelligence for France & Europe — news, analyses, research."},positioning:{fr:["Stan = Corporate Developer augmenté par l'IA : les agents identifient, qualifient et approchent les entreprises à racheter ou dans lesquelles investir.","Du signal à la signature — de nouvelles opportunités qualifiées livrées chaque jour dans la boîte mail.","Preuve publique quotidienne : /actualites (opérations M&A + levées par secteur), /analysis (analyses d'entreprises), /research.","Deux offres : Proplace OS 3 000 € HT/mois (votre équipe contacte) · Proplace+ 9 000 € HT/mois + success fee (on contacte les CEOs en votre nom)."],en:["Stan = AI Corporate Developer: agents identify, qualify & approach companies you should acquire or invest in.","From Signal to Signature — new qualified opportunities delivered every day in your inbox.","Daily public proof: /actualites (M&A + fundraising by sector), /analysis (company analyses), /research.","Two offers: Proplace OS €3,000/mo (your team runs outreach) · Proplace+ €9,000/mo + success fee (we contact target CEOs in your name)."]},uvp:{fr:["18 moteurs de sourcing quotidiens · requêtes illimitées.","Mémos de niveau décision (HTML + PDF) — chacun se termine par un verdict : CALL · CONSIDER · MONITOR · PASS.","Acquisition Mandate Engine — re-scoré chaque jour, snapshot livré le lundi.","Modèles financiers : acquéreur stratégique · LBO · build-up · wargaming M&A.","Escalade humaine : un Corporate Developer relance si un dossier prioritaire reste sans OUI/NON le lundi 16 h."],en:["18 daily sourcing engines · unlimited queries.","Decision-grade memos (HTML + PDF) — each ending on a verdict: CALL · CONSIDER · MONITOR · PASS.","Acquisition Mandate Engine — re-scored daily, snapshot delivered every Monday.","Financial models: strategic acquirer · LBO · build-up · M&A wargaming.","Human escalation: a Corporate Developer reaches out if a priority file has no YES/NO by Monday 4 PM."]},colors:[{name:"Vert brand",hex:"#4AC67F",role:"Accent principal — « la » du logo, em des titres, eyebrows, hover boutons, CTA"},{name:"Vert foncé",hex:"#36a866",role:"Liens (pages éditoriales), hover du vert"},{name:"Encre",hex:"#0A0A0A",role:"Titres, texte, boutons noirs (fond)"},{name:"Texte secondaire",hex:"#444444",role:"Paragraphes (--sub)"},{name:"Texte tertiaire",hex:"#777777",role:"Légendes, sous-titres (--mid)"},{name:"Texte discret",hex:"#AAAAAA",role:"Labels, eyebrows neutres, notes (--lite)"},{name:"Filet",hex:"#E8E8E4",role:"Bordures 1px + grilles à gap 1px (--line)"},{name:"Fond chaud",hex:"#F6F6F3",role:"Fond de sections (warm gray, --bg)"},{name:"Vert pâle",hex:"#EFF9F4",role:"Surfaces positives « avec Stan » (--gp)"},{name:"Rouge pâle",hex:"#FEF5F4",role:"Surfaces négatives « sans » (--rp)"},{name:"Rouge",hex:"#C0392B",role:"Colonne « manuel / sans Stan », verdict PASS — jamais un CTA"},{name:"Navy footer",hex:"#0f1f33",role:"Fond du footer (texte #c7d0db, titres colonnes #7d93ab)"},{name:"Vert sur navy",hex:"#a8e6c4",role:"Liens pill News/Analysis/Research du footer"},{name:"Texte sur CTA vert",hex:"#06281a",role:"Texte des boutons verts sur fond navy"},{name:"Verdict CONSIDER",hex:"#E67E22",role:"Orange verdict (daily ritual)"},{name:"Verdict MONITOR",hex:"#2980B9",role:"Bleu verdict (daily ritual)"}],fonts:[{name:"Inter",weight:"300–900 (Google Fonts)",use:"Tout le site — titres 800/900 letter-spacing négatif, eyebrows uppercase espacées (.2em). Fallback Helvetica Neue."},{name:"Courier New",weight:"400",use:"Monospace — contraintes techniques, blocs code (setup wizard, docs)."}],logoMark:"Wordmark « Proplace » — encre #0A0A0A, syllabe « la » en vert #4AC67F avec un sourire vert dessous. Favicon = le sourire seul. Sur fond navy/sombre : logo passé en blanc (filter: brightness(0) invert(1)).",assets:[{label:"Logo wordmark (PNG)",url:"https://proplace.co/logo.png",note:"Source of truth — fond transparent, encre #0A0A0A + « la » vert + sourire. Sert aussi d'image OG."},{label:"Favicon (sourire seul)",url:"https://proplace.co/favicon.png",note:"Le sourire vert #4AC67F isolé — onglets navigateur"},{label:"Site EN (homepage)",url:"https://proplace.co/",note:"Hero Stan, pricing OS / Proplace+, architecture, équipe"},{label:"Site FR",url:"https://proplace.co/fr",note:"Même site, copy FR (toggle langue, hreflang)"},{label:"Actualités M&A + levées",url:"https://proplace.co/actualites/",note:"Hub éditorial quotidien pré-rendu — mêmes tokens (#4AC67F / Inter)"},{label:"Analyses d'entreprises",url:"https://proplace.co/analysis/",note:"Mémos publics (marché, concurrence, SWOT)"},{label:"Research",url:"https://proplace.co/research/",note:"Section research (vidéos / dossiers)"},{label:"Flux RSS",url:"https://proplace.co/actualites/feed.xml",note:"Proplace — M&A & levées de fonds"},{label:"Newsletter",url:"https://proplace.co/newsletter",note:"Inscription — opportunités qualifiées chaque jour"},{label:"LinkedIn",url:"https://www.linkedin.com/in/alexandre-proplace/",note:"sameAs officiel (JSON-LD Organization)"},{label:"Contact",url:"mailto:alexandre@proplace.co",note:"Email de contact du footer"},{label:"Carte de visite",url:"",note:"Pas encore d'asset — à générer : wordmark sur blanc, Inter, filet #E8E8E4, accent #4AC67F"},{label:"Cockpit meeting (interne)",url:"https://analysis.proplace.co/meeting/",note:"Outil interne — accent ardoise #0f172a ≠ charte publique"}],keyPhrases:{fr:["Du signal à la signature.","Voici Stan, votre Corporate Developer augmenté par l'IA.","Nos agents identifient, qualifient & approchent les entreprises que vous devriez racheter ou dans lesquelles investir.","De nouvelles opportunités qualifiées livrées chaque jour dans votre boîte mail.","Pas une liste de cibles. Une couche de conviction permanente.","Des mémos de niveau décision — chacun se termine par un verdict.","CALL · CONSIDER · MONITOR · PASS."],en:["From Signal to Signature.","Meet Stan, Your AI Corporate Developer.","Our agents identify, qualify & approach companies you should acquire or invest in.","New qualified opportunities delivered every day in your inbox.","Not a target list. A standing conviction layer.","Decision-grade memos — each ending on a verdict.","CALL · CONSIDER · MONITOR · PASS."]},doDont:{do:["Vert #4AC67F en accent seulement : mots en italique-vert dans les titres, eyebrows, hover — jamais en fond de page entier.","Boutons noirs #0A0A0A à angles droits (radius 0), hover → vert #4AC67F.","Inter partout (300–900) ; titres 800/900 en letter-spacing négatif ; eyebrows uppercase très espacées.","Grilles au filet : cellules blanches sur fond #E8E8E4 avec gap 1px (stats, pricing, tableaux).","Comparaisons : rouge pâle #FEF5F4 = « sans », vert pâle #EFF9F4 = « avec Stan ».","Sur fond navy #0f1f33 : logo passé en blanc (invert), CTA vert avec texte #06281a."],dont:["Pas d'arrondis sur le site public (radius 0) — les coins ronds sont réservés au cockpit interne.","Ne pas confondre : l'ardoise #0f172a est l'accent du COCKPIT multi-tenant, pas la charte publique (vert #4AC67F / encre #0A0A0A).","Pas de violet (accent cockpit Maximum Insurance) ni de rouge MI #ec3013 chez Proplace.","Ne jamais déformer le wordmark ni recolorer le « la » — le sourire reste vert.","Le rouge #C0392B sert aux colonnes « sans » et au verdict PASS — jamais à un CTA.","Jamais de doré (règle transverse), jamais de filler dans les posts — chaque post s'ancre dans une opération réelle."]},templatesIntro:{fr:"Galerie visuelle complète. PNG live (matinale) + maquettes HTML en styles inline (lisibles sans CSS distant). Chaque opération s’affiche en 3 teintes : vert · noir · blanc. Clique pour agrandir.",en:"Full visual gallery. Live PNGs (morning slots) + HTML mocks with inline styles (readable without remote CSS). Every operation shown in 3 tints: green · black · white. Click to enlarge."},templates:[{id:"ma",title:"M&A DU JOUR",band:"#0B1220",picto:"⬛ agrégat",group:"Matinale",what:"Carte agrégée M&A du jour + heatmap secteurs. PNG live + maquette en 3 teintes.",when:"Créneau autopost ma_9h (X + LinkedIn).",copyHook:"La même actualité que tout le monde. Le tri, pour vous seul. — en légende, jamais sous l’image.",urlHint:"https://proplace.co/actualites/operations/cartes/carte-ma-{YYYY-MM-DD}.png",formats:"X 1200×675 · LinkedIn 1080×1350 (-li)",tint:"t-k (canon) · trio ci-dessous",showTints:!0,previews:[{label:"Paysage X · 11 août 2026 (live)",url:"https://proplace.co/actualites/operations/cartes/carte-ma-2026-08-11.png"},{label:"Portrait LinkedIn · 11 août 2026 (live)",url:"https://proplace.co/actualites/operations/cartes/carte-ma-2026-08-11-li.png",portrait:!0},{label:"Heatmap secteurs M&A · 8 août (live)",url:"https://proplace.co/actualites/operations/cartes/heatmap-ma-2026-08-08.png"}],mock:{kind:"ma",kicker:"M&A",tint:"t-k",date_fr:"11 AOÛT 2026",word:"7 opérations",word_cls:"sm",who:"Vendredi 11 août · marché Europe",what:null,band:{type:"rows",cells:[{v:"5 Md€",k:"Iberdrola"},{v:"3 Md€",k:"Top deal"},{v:"×3",k:"banques"}]},media:{layout:"solo",items:[{src:A("MA","#0B1220"),cap:"Le marché du jour",alt:"M&A"}]}}},{id:"levee",title:"LEVÉES DU JOUR",band:"#0E8A4F",picto:"🟩 agrégat",group:"Matinale",what:"Carte agrégée levées + heatmap. PNG live + maquette en 3 teintes.",when:"Créneau autopost vc_14h (X + LinkedIn).",copyHook:"Les montants, les stades, les secteurs — faits du feed uniquement.",urlHint:"https://proplace.co/actualites/operations/cartes/carte-levees-{YYYY-MM-DD}.png",formats:"X 1200×675 · LinkedIn 1080×1350 (-li)",tint:"t-g (canon) · trio ci-dessous",showTints:!0,previews:[{label:"Paysage X · 8 août 2026 (live)",url:"https://proplace.co/actualites/operations/cartes/carte-levees-2026-08-08.png"},{label:"Heatmap secteurs levées · 8 août (live)",url:"https://proplace.co/actualites/operations/cartes/heatmap-levees-2026-08-08.png"}],mock:{kind:"levee",kicker:"Levées",tint:"t-g",date_fr:"8 AOÛT 2026",word:"2 levées",word_cls:"sm",who:"Vendredi 8 août · 312 M€ levés",what:null,band:{type:"rows",cells:[{v:"30 M€",k:"Moss · D"},{v:"21 M€",k:"Keiron"},{v:"20 M€",k:"Sonomind"}]},media:{layout:"solo",items:[{src:A("LV","#0A6B3D"),cap:"Les levées du jour",alt:"Levées"}]}}},{id:"rachat",title:"RACHAT",band:"#0B1220",picto:"⬛ opération",group:"Opération",what:"M&A finalisé. Gros mot « Rachetée ». Bande acquéreur → cible + montant. Exemple : Moore → Adagium.",when:"Chaque M&A qualifié du feed (~50 % des cartes). Canon = teinte noire.",copyHook:"Acquéreur → cible · montant corroboré · secteur / pays.",urlHint:"kind=rachat · card_spec.py → social_cards.py",formats:"X 1200×675 · LinkedIn 1080×1350",tint:"canon t-k · affiché en 3 teintes",showTints:!0,mock:{kind:"rachat",kicker:"Rachat",tint:"t-k",date_fr:"6 AOÛT 2026",word:"Rachetée",who:"Adagium · FinTech · Pays-Bas",what:"logiciels pharma",band:{type:"deal",left:"Moore",right:"Adagium",amount:"1,2 Md€"},media:{layout:"duo",items:[{src:A("MO","#123C6B"),cap:"Acquéreur",alt:"Moore"},{src:A("AD","#0A6B3D"),cap:"Cible",alt:"Adagium"}]}}},{id:"levee_une",title:"LEVÉE DE FONDS",band:"#0E8A4F",picto:"🟩 opération",group:"Opération",what:"Levée individuelle. Exemple : Moss · Series D · Allemagne. Canon = teinte verte.",when:"Chaque levée qualifiée (~40 % des cartes).",copyHook:"Montant · Series X · pays — zéro chiffre inventé.",urlHint:"kind=levee_une",formats:"X 1200×675 · LinkedIn 1080×1350",tint:"canon t-g · affiché en 3 teintes",showTints:!0,mock:{kind:"levee_une",kicker:"Levée de fonds",tint:"t-g",date_fr:"7 AOÛT 2026",word:"Levée",who:"Moss · FinTech · Berlin",what:"AI / ML",band:{type:"rows",cells:[{v:"30 M€",k:"Montant"},{v:"Series D",k:"Stade"},{v:"Allemagne",k:"Pays"}]},media:{layout:"solo",items:[{src:A("MO","#0B1220"),cap:"Moss",alt:"Moss"}]}}},{id:"en_cours",title:"EN COURS",band:"#64748b",picto:"⬜ opération",group:"Opération",what:"Annoncé / négociation / offre — PAS finalisé. Pas de flèche ni montant. Canon = fond blanc.",when:"operation_status ∈ {annoncé, en négociation, offre déposée}.",copyHook:"EN COURS · pas « Rachetée » tant que ce n’est pas close.",urlHint:"kind=en_cours · tint t-w",formats:"X 1200×675 · LinkedIn 1080×1350",tint:"canon t-w · affiché en 3 teintes",showTints:!0,mock:{kind:"en_cours",kicker:"En cours",tint:"t-w",date_fr:"1 AOÛT 2026",word:"En cours",who:"Commerzbank · FinTech · Allemagne",what:"banque",band:{type:"rows",cells:[{v:"UniCredit",k:"Prétendant"},{v:"Annoncé",k:"Statut"}]},media:{layout:"solo",items:[{src:A("CO","#1F4E79"),cap:"Commerzbank",alt:"Commerzbank"}]}}},{id:"presse",title:"ACTUALITÉ / PRESSE",band:"#64748b",picto:"⬜ signal",group:"Opération",what:"Bruit qui compte hors deal clos — bande quote. Canon = fond blanc.",when:"item_kind presse/news.",copyHook:"Une actualité sourcée, pas une rumeur.",urlHint:"kind=presse · tint t-w",formats:"X 1200×675 · LinkedIn 1080×1350",tint:"canon t-w · affiché en 3 teintes",showTints:!0,mock:{kind:"presse",kicker:"Actualité",tint:"t-w",date_fr:"8 AOÛT 2026",word:"Presse",who:"REPUR · Climate & Energy · Italie",what:"Trois sources concordantes cette semaine",band:{type:"quote",text:"Kemira renforce son traitement durable de l’eau"},media:{layout:"solo",items:[{src:A("RE","#1E5FCC"),cap:"REPUR",alt:"REPUR"}]}}},{id:"recrutement",title:"RECRUTEMENT",band:"#0E8A4F",picto:"🟩 signal",group:"Opération",what:"Signal hiring. Exemple feed : Fly.io. Canon = teinte verte.",when:"item_kind recrutement/hiring — jamais un plan social.",copyHook:"Société · géographie · secteur.",urlHint:"kind=recrutement · tint t-g",formats:"X 1200×675 · LinkedIn 1080×1350",tint:"canon t-g · affiché en 3 teintes",showTints:!0,mock:{kind:"recrutement",kicker:"Recrutement",tint:"t-g",date_fr:"25 JUILLET 2026",word:"Recrute",who:"Fly.io · Infrastructure · États-Unis",what:"AI / ML",band:{type:"rows",cells:[{v:"États-Unis",k:"Pays"},{v:"Infra",k:"Secteur"}]},media:{layout:"solo",items:[{src:A("FL","#1A4A5B"),cap:"Fly.io",alt:"Fly.io"}]}}},{id:"postes",title:"POSTES (+N)",band:"#0E8A4F",picto:"🟩 signal",group:"Opération",what:"Variante recrutement quand jobs_count est extractible — gros mot « +22 postes ».",when:"Titre « ouvre N postes » / jobs_count posé.",copyHook:"+N postes · répartition métiers si dispo.",urlHint:"kind=recrutement · word_cls override jobs_count",formats:"X 1200×675 · LinkedIn 1080×1350",tint:"canon t-g · affiché en 3 teintes",showTints:!0,mock:{kind:"recrutement",kicker:"Recrutement",tint:"t-g",date_fr:"8 AOÛT 2026",word:"+22 postes",word_cls:"sm",who:"Tessa · Londres · Paris · Remote",what:null,band:{type:"rows",cells:[{v:"9",k:"ingénieurs"},{v:"7",k:"commerciaux"},{v:"6",k:"ops"}]},media:{layout:"solo",items:[{src:A("T","#0A6B3D"),cap:"Tessa",alt:"Tessa"}]}}},{id:"nomination",title:"NOMINATION",band:"#64748b",picto:"⬜ signal",group:"Opération",what:"Version dégradée : POSTE · SOCIÉTÉ. Pas de flèche X→Y. Canon = fond blanc.",when:"item_kind nomination/appointment — conditionnel exclu.",copyHook:"Poste · société — faits du titre uniquement.",urlHint:"kind=nomination · tint t-w",formats:"X 1200×675 · LinkedIn 1080×1350",tint:"canon t-w · affiché en 3 teintes",showTints:!0,mock:{kind:"nomination",kicker:"Nomination",tint:"t-w",date_fr:"8 AOÛT 2026",word:"Nomination",who:"Claire Vasseur · VP Engineering",what:null,band:{type:"rows",cells:[{v:"VP Eng.",k:"Poste"},{v:"Tessa",k:"Société"}]},media:{layout:"solo",items:[{src:A("CV","#8FA6BC"),cap:"Claire Vasseur",alt:"Claire Vasseur"}]}}},{id:"verdict",title:"VERDICT (LE CRIBLE)",band:"#0B1220",picto:"⬛ preuve",group:"Opération",what:"Deux verdicts opposés sur la même société (retenue vs écartée) — personne ne peut copier. Prototype éditorial.",when:"1/semaine · preuve différenciante Proplace.",copyHook:"La même société. Deux thèses. Deux réponses.",urlHint:"proto cartes sociales · non encore kind card_spec",formats:"X 1200×675 · LinkedIn 1080×1350",tint:"canon t-k · affiché en 3 teintes",showTints:!0,mock:{kind:"verdict",kicker:"Le crible",tint:"t-k",date_fr:"8 AOÛT 2026",word:"Deux verdicts",word_cls:"xs",who:"Effiz · SaaS comptable · France",what:"La même société. Deux thèses.",band:{type:"verdict",ok:{title:"✓ RETENUE — A",body:"Brique d’automatisation",score:"87"},no:{title:"✗ ÉCARTÉE — B",body:"Recouvrement 63 %",score:"31"}},media:null}},{id:"signal",title:"SIGNAL NOTOIRE",band:"#0B1220",picto:"⬛ créneau",group:"Créneau social",what:"Signaux « connus » non encore repris presse. Créneau 11h (OFF par défaut).",when:"signal_11h · CGU Terms §5.",copyHook:"Un signal public, pas un deal client.",urlHint:"twitter_post_signal / linkedin_post_signal",formats:"Texte X + LinkedIn · carte optionnelle",tint:"canon t-k · affiché en 3 teintes",showTints:!0,mock:{kind:"signal",kicker:"Signal",tint:"t-k",date_fr:"11 AOÛT 2026",word:"Signal",who:"Société connue · Europe",what:"Mouvement public non encore dans la presse M&A",band:null,media:{layout:"solo",items:[{src:A("SG","#334155"),cap:"Signal",alt:"Signal"}]}}},{id:"research",title:"RESEARCH / CARTE MENTALE",band:"#0E8A4F",picto:"🟩 créneau",group:"Créneau social",what:"Post technique du jour + mindmap. Heatmap live + maquette « thèse » en 3 teintes.",when:"Créneau research_18h.",copyHook:"Une thèse, ses cibles — la mindmap parle.",urlHint:"brief.research_mindmap_url · proplace.co/research",formats:"Mindmap + lien /research",tint:"canon t-g · affiché en 3 teintes",showTints:!0,previews:[{label:"Heatmap M&A (rail cartes du jour)",url:"https://proplace.co/actualites/operations/cartes/heatmap-ma-2026-08-08.png"}],mock:{kind:"research",kicker:"Thèse",tint:"t-g",date_fr:"8 AOÛT 2026",word:"14 cibles",word_cls:"sm",who:"Research du jour · Europe",what:"Trois angles d’acquisition tirés d’une seule note",band:{type:"quote",text:"Digitaliser le monde physique, industrie par industrie"},media:{layout:"solo",items:[{src:A("R","#0A6B3D"),cap:"Carte mentale",alt:"Research"}]}}}],packs:[{name:"Proplace OS",price:"3 000 € HT / mois",commission:"setup 15 K€ · facturation trimestrielle · sortie 90 j",pitch:"The conviction engine — 18 moteurs de sourcing, jusqu'à 200 mémos/mois, séquences prêtes à envoyer : votre équipe contacte les CEOs."},{name:"Proplace+",price:"9 000 € HT / mois",commission:"+ success fee au closing : 5 % ≤2 M€ · 4 % 2–10 M€ · 3 % 10–50 M€ · 2 % >50 M€",pitch:"We run the deal, not just the data — on contacte les CEOs en votre nom, coordination DD, support LOI, négociations."}],partners:[],emergency:null,socialTone:{fr:"Expert, factuel, orienté deal. Chaque post s'ancre dans une opération réelle (montant, secteur, source) et renvoie vers l'article /actualites ou l'analyse. Gras + italique pour la lisibilité, jamais de filler.",en:"Expert, factual, deal-oriented. Every post is anchored in a real transaction (amount, sector, source) and links to the /actualites article or the analysis. Bold + italics for scannability, never filler."}},sosuites:{name:"SOSUITES",short:"SOSUITES",site:"https://www.sosuites.com",tagline:{fr:"Amour. Secrets. Vengeance. Une minute par épisode.",en:"Love. Lies. Revenge. One minute at a time."},subtagline:{fr:"Slogan proposé le 11/12, à valider par Alexandre. Des micro-séries d’une minute, un nouvel épisode chaque jour à 9 h 30, en français et en anglais.",en:"Proposed slogan (11/12), pending Alexandre’s approval. One-minute micro-dramas, a new episode every day, in French and English."},positioning:{fr:["Des micro-séries verticales d’une minute : 12 clips de 5 s par épisode, chaque fin sur un rebondissement, en français et en anglais, « Créé avec l’IA ».","Deux univers et des originales : les familles riches de la Riviera (univers BLUE BLOOD, un nom interne, jamais écrit en public), la cour de Louis XIV (LOUIS, « Histoire inspirée de faits réels »), et des séries originales tirées des tendances du jour.","Un épisode par jour à 9 h 30 : un jour test, un nouvel épisode 1 (BLUE BLOOD → LOUIS → originale) ; un jour suite, l’épisode suivant de la meilleure série qui a plu.","Chaque épisode 1 reçoit 5 € de pub Meta en français et 5 € en anglais pendant 24 h. Les séries qui plaisent continuent ; la pub monte par paliers de 10, 50 puis 150 €, chacun sur le oui d’Alexandre.","Un seul compte par langue sur Instagram, TikTok, Facebook, YouTube et X. Sur sosuites.com : les épisodes 1 à 4 gratuits, le mur au 5, « Préviens-moi » pour la suite, et « Mes séries » où les clients écrivent leur propre série."],en:["One-minute vertical micro-dramas: 12 five-second clips per episode, every ending on a twist, in French and English, “Made with AI”.","Two universes plus originals: the rich families of the Riviera (the BLUE BLOOD universe, an internal name never used in public), the court of Louis XIV (LOUIS, “Inspired by real events”), and original series drawn from the day’s trends.","One episode a day at 9:30 am (Paris): a test day brings a new episode 1 (BLUE BLOOD → LOUIS → original); a follow-up day brings the next episode of the best series that landed.","Every episode 1 gets €5 of Meta ads in French and €5 in English for 24 h. The series that land go on; ads step up by €10, €50 then €150, each on Alexandre’s yes.","One account per language on Instagram, TikTok, Facebook, YouTube and X. On sosuites.com: episodes 1 to 4 free, the paywall at 5, “Notify me” for what comes next, and “My series”, where customers write their own series."]},uvp:{fr:["Une histoire entière en une minute, et l’envie de la suivante : chaque épisode finit sur un rebondissement.","Les passions qui marchent partout : amour, secrets, vengeance, familles riches, cour royale.","Un nouvel épisode chaque jour, et les histoires que le public regarde le plus ont leur suite en premier.","Gratuit pour commencer : les 4 premiers épisodes de chaque série, sur les réseaux et sur sosuites.com, sans appli.","Ta propre série : dans « Mes séries », tu écris l’histoire et le studio la tourne."],en:["A whole story in one minute, and the urge for the next one: every episode ends on a twist.","The passions that work everywhere: love, secrets, revenge, rich families, a royal court.","A new episode every day, and the stories people watch the most get their next episode first.","Free to start: the first 4 episodes of every series, on social media and on sosuites.com, no app needed.","Your own series: in “My series”, you write the story and the studio shoots it."]},colors:[{name:"Jaune curseur",hex:"#F6C518",role:"Le signe de la marque : le curseur ▍, le nom de qui parle dans les sous-titres, les boutons. Jamais en fond de page. (Le moteur dessine le bouton de la carte B en #FFD400, un peu plus vif : à aligner ou à garder.)"},{name:"Fond",hex:"#0A0A0B",role:"Fond du site, des icônes, des cartes et des bannières"},{name:"Encre",hex:"#F5F5F1",role:"Texte, répliques des sous-titres et S sur fond sombre (blanc cassé, jamais #FFFFFF pur)"}],fonts:[{name:"Inter Black",weight:"900",use:"Le mot SOSUITES (logo), « ÉPISODE 2 » de la carte de fin, les gros titres"},{name:"Inter ExtraBold",weight:"800",use:"Le slogan, les répliques des sous-titres, le bouton « S’abonner »"}],logoMark:"SOSUITES▍ — le mot en Inter Black, suivi du curseur d’écriture jaune #F6C518 : droit, largeur 0,25 H, il dépasse de 0,17 H en haut et en bas, à 0,17 H de la dernière lettre (H = hauteur des capitales). Icône : le S et le curseur sur fond #0A0A0B. Dans chaque épisode, « SOSUITES▍ » et « Créé avec l’IA. » restent en haut à gauche, du premier plan à la carte de fin. Slogan proposé le 11/12 : « Love. Lies. Revenge. One minute at a time. » / « Amour. Secrets. Vengeance. Une minute par épisode. ». L’ancienne signature « Écris la suite▍ » ne va plus sur les nouveaux visuels.",logoPreviews:[{src:"/meeting/brand/sosuites-logo-clair.png",bg:"#0A0A0B",label:"logo clair",downloadName:"sosuites-logo-clair.png"},{src:"/meeting/brand/sosuites-logo-sombre.png",bg:"#ffffff",label:"logo sombre",downloadName:"sosuites-logo-sombre.png"},{src:"/meeting/brand/sosuites-icone-1024.png",bg:"#f1f5f9",label:"icône S▍",downloadName:"sosuites-icone-1024.png",height:72},{src:"/meeting/brand/sosuites-avatar-1080.png",bg:"#f1f5f9",label:"photo de profil",downloadName:"sosuites-avatar-1080.png",height:72,round:!0}],assets:[{label:"Logo clair — fond transparent (PNG 2400×435)",url:"/meeting/brand/sosuites-logo-clair.png",downloadName:"sosuites-logo-clair.png",previewBg:"dark",note:"Sur fond sombre : vidéos, pubs, en-têtes du site"},{label:"Logo sombre — fond transparent (PNG 2400×435)",url:"/meeting/brand/sosuites-logo-sombre.png",downloadName:"sosuites-logo-sombre.png",note:"Sur fond clair : e-mails, documents, deck"},{label:"Logo sur fond noir (PNG 2704×739)",url:"/meeting/brand/sosuites-logo-fond-noir.png",downloadName:"sosuites-logo-fond-noir.png",note:"Fond #0A0A0B cuit dans le fichier"},{label:"Logo sur fond blanc (PNG 2704×739)",url:"/meeting/brand/sosuites-logo-fond-blanc.png",downloadName:"sosuites-logo-fond-blanc.png",note:"Fond #FFFFFF cuit dans le fichier — signature mail, Word"},{label:"Icône S▍ carrée (PNG 1024×1024, sans transparence)",url:"/meeting/brand/sosuites-icone-carree-1024.png",downloadName:"sosuites-icone-carree-1024.png",note:"Icône d’appli pour les portails développeurs (TikTok, Google) et les magasins : ils arrondissent eux-mêmes"},{label:"Icône S▍ (PNG 1024, coins arrondis transparents)",url:"/meeting/brand/sosuites-icone-1024.png",downloadName:"sosuites-icone-1024.png",note:"L’icône de l’appli et du site"},{label:"Photo de profil (PNG 1080×1080)",url:"/meeting/brand/sosuites-avatar-1080.png",downloadName:"sosuites-avatar-1080.png",note:"Les 10 comptes (Instagram, TikTok, Facebook, YouTube, X, en français et en anglais), comme dans le kit du 11/12 : le signe tient dans le rond, sans texte"},{label:"Photo de profil YouTube (PNG 800×800)",url:"/meeting/brand/sosuites-avatar-youtube-800.png",downloadName:"sosuites-avatar-youtube-800.png",note:"Le format conseillé par YouTube, pour les deux chaînes"},{lang:"fr",label:"Bannière YouTube, chaîne « Sosuites » (JPG 2560×1440)",url:"/meeting/brand/sosuites-banniere-youtube-slogan-2560x1440.jpg",downloadName:"sosuites-banniere-youtube-slogan-2560x1440.jpg",note:"Kit du 11/12 : une image de chaque série de part et d’autre ; au centre SOSUITES▍, « Amour. Secrets. Vengeance. Une minute par épisode. », « Un nouvel épisode chaque jour · sosuites.com », dans la zone visible sur téléphone"},{lang:"en",label:"Bannière YouTube, chaîne @sosuites_com (JPG 2560×1440)",url:"/meeting/brand/sosuites-banniere-youtube-slogan-2560x1440-en.jpg",downloadName:"sosuites-banniere-youtube-slogan-2560x1440-en.jpg",note:"Kit du 11/12 : « Love. Lies. Revenge. One minute at a time. », « New episode every day · sosuites.com »"},{lang:"fr",label:"Bannière X, @sosuites (JPG 1500×500)",url:"/meeting/brand/sosuites-banniere-x-slogan-1500x500.jpg",downloadName:"sosuites-banniere-x-slogan-1500x500.jpg",note:"Kit du 11/12 : le slogan au centre, une image de chaque série de part et d’autre"},{lang:"en",label:"Bannière X, @sosuites_com (JPG 1500×500)",url:"/meeting/brand/sosuites-banniere-x-slogan-1500x500-en.jpg",downloadName:"sosuites-banniere-x-slogan-1500x500-en.jpg",note:"Kit du 11/12"},{lang:"fr",label:"Couverture Facebook, page SOSUITES (JPG 1640×624)",url:"/meeting/brand/sosuites-couverture-facebook-slogan-1640x624.jpg",downloadName:"sosuites-couverture-facebook-slogan-1640x624.jpg",note:"Kit du 11/12 : le slogan au centre, Fais-la signer et La Gouvernante du roi de part et d’autre"},{lang:"en",label:"Couverture Facebook, page @sosuites.com (JPG 1640×624)",url:"/meeting/brand/sosuites-couverture-facebook-slogan-1640x624-en.jpg",downloadName:"sosuites-couverture-facebook-slogan-1640x624-en.jpg",note:"Kit du 11/12"},{lang:"fr",label:"Image d’un épisode (JPG 720×1280)",url:"/meeting/brand/sosuites-episode-image.jpg",downloadName:"sosuites-episode-image.jpg",note:"« Fais-la signer », épisode 1, à 20 s : SOSUITES▍ et « Créé avec l’IA. » en haut à gauche, la réplique en bas"},{lang:"en",label:"Image d’un épisode (JPG 720×1280)",url:"/meeting/brand/sosuites-episode-image-en.jpg",downloadName:"sosuites-episode-image-en.jpg",note:"« Make Her Sign », episode 1, à 23,5 s : « Made with AI. » en haut à gauche"},{lang:"fr",label:"Carte de fin B, réseaux (JPG 720×1280)",url:"/meeting/brand/sosuites-carte-b-reseaux.jpg",downloadName:"sosuites-carte-b-reseaux.jpg",note:"« ÉPISODE 2 », le bouton « + S’abonner » et le doigt, juste avant le tap (58,6 s)"},{lang:"en",label:"Carte de fin B, réseaux (JPG 720×1280)",url:"/meeting/brand/sosuites-carte-b-reseaux-en.jpg",downloadName:"sosuites-carte-b-reseaux-en.jpg",note:"« EPISODE 2 », « + Follow », « so you don’t miss it »"},{lang:"fr",label:"Carte de fin B, site (JPG 720×1280)",url:"/meeting/brand/sosuites-carte-b-site.jpg",downloadName:"sosuites-carte-b-site.jpg",note:"« 🔔 Préviens-moi », « l’épisode 2 arrive bientôt »"},{lang:"en",label:"Carte de fin B, site (JPG 720×1280)",url:"/meeting/brand/sosuites-carte-b-site-en.jpg",downloadName:"sosuites-carte-b-site-en.jpg",note:"« 🔔 Notify me », « episode 2 is coming soon »"},{label:"Site",url:"https://www.sosuites.com/",note:"Accueil, séries, lecteur. Les liens de bio et les adresses courtes de chaque série : onglet Guide → Comptes réseaux et Liens et suivi"},{lang:"fr",label:"Ancien (novembre, « Écris la suite▍ ») · Bannière X (PNG 1500×500)",url:"/meeting/brand/sosuites-banniere-x-1500x500.png",downloadName:"sosuites-banniere-x-1500x500.png",note:"Remplacée par la bannière X du kit du 11/12 (plus haut)"},{lang:"en",label:"Ancien (novembre, « Write what happens next▍ ») · Bannière X (PNG 1500×500)",url:"/meeting/brand/sosuites-banniere-x-1500x500-en.png",downloadName:"sosuites-banniere-x-1500x500-en.png",note:"Remplacée par la bannière X du kit du 11/12 (plus haut)"},{lang:"fr",label:"Ancien (novembre) · Bannière YouTube (PNG 2560×1440)",url:"/meeting/brand/sosuites-banniere-youtube-2560x1440.png",downloadName:"sosuites-banniere-youtube-2560x1440.png",note:"Remplacée par la bannière YouTube du kit du 11/12 (plus haut)"},{lang:"en",label:"Ancien (novembre) · Bannière YouTube (PNG 2560×1440)",url:"/meeting/brand/sosuites-banniere-youtube-2560x1440-en.png",downloadName:"sosuites-banniere-youtube-2560x1440-en.png",note:"Remplacée par la bannière YouTube du kit du 11/12 (plus haut)"},{lang:"fr",label:"Aperçu de lien (PNG 1200×630)",url:"/meeting/brand/sosuites-partage-1200x630.png",downloadName:"sosuites-partage-1200x630.png",note:"Le même que www.sosuites.com/public/v3/og-home.png, celui que le site sert aujourd’hui (signature de novembre)"},{lang:"en",label:"Aperçu de lien (PNG 1200×630)",url:"/meeting/brand/sosuites-partage-1200x630-en.png",downloadName:"sosuites-partage-1200x630-en.png",note:"Version anglaise ; le site sert aujourd’hui l’aperçu français sur toutes ses pages"},{lang:"fr",label:"Ancien (novembre) · Post Instagram à épingler (PNG 1080×1350)",url:"/meeting/brand/sosuites-post-instagram-1080x1350.png",downloadName:"sosuites-post-instagram-1080x1350.png",note:"Signature « Écris la suite▍ » : aujourd’hui, on épingle l’épisode 1 de chaque série"},{lang:"en",label:"Ancien (novembre) · Post Instagram à épingler (PNG 1080×1350)",url:"/meeting/brand/sosuites-post-instagram-1080x1350-en.png",downloadName:"sosuites-post-instagram-1080x1350-en.png",note:"Signature « Write what happens next▍ »"},{lang:"fr",label:"Ancien (novembre) · Couverture verticale (PNG 1080×1920)",url:"/meeting/brand/sosuites-couverture-1080x1920.png",downloadName:"sosuites-couverture-1080x1920.png",note:"Signature « Écris la suite▍ » ; un épisode prend aujourd’hui une image du film en couverture"},{lang:"en",label:"Ancien (novembre) · Couverture verticale (PNG 1080×1920)",url:"/meeting/brand/sosuites-couverture-1080x1920-en.png",downloadName:"sosuites-couverture-1080x1920-en.png",note:"Signature « Write what happens next▍ »"},{lang:"fr",label:"Ancien (novembre) · Signature e-mail (PNG 1072×447)",url:"/meeting/brand/sosuites-signature-email.png",downloadName:"sosuites-signature-email.png",note:"Fond blanc cuit dans le fichier, à insérer à 360 px de large ; à refaire avec le slogan une fois validé"},{lang:"en",label:"Ancien (novembre) · Signature e-mail (PNG 1072×384)",url:"/meeting/brand/sosuites-signature-email-en.png",downloadName:"sosuites-signature-email-en.png",note:"Fond blanc cuit dans le fichier, à insérer à 360 px de large"},{lang:"fr",label:"Ancien (Valmont, novembre) · Pub « curseur » : image d’un clip (JPG 1080×1920)",url:"/meeting/brand/sosuites-pub-clip.jpg",downloadName:"sosuites-pub-clip.jpg",note:"Le Contrat Valmont · Épisode 1 : remplacée par l’image d’un épisode (plus haut)"},{lang:"en",label:"Ancien (Valmont, novembre) · Pub « curseur » : image d’un clip (JPG 1080×1920)",url:"/meeting/brand/sosuites-pub-clip-en.jpg",downloadName:"sosuites-pub-clip-en.jpg",note:"The Valmont Contract · Episode 1"},{lang:"fr",label:"Ancien (Valmont, novembre) · Pub « curseur » : carte « question » (JPG 1080×1920)",url:"/meeting/brand/sosuites-pub-carte-de-fin.jpg",downloadName:"sosuites-pub-carte-de-fin.jpg",note:"Remplacée par la carte de fin B : plus de question à la fin"},{lang:"en",label:"Ancien (Valmont, novembre) · Pub « curseur » : carte « question » (JPG 1080×1920)",url:"/meeting/brand/sosuites-pub-carte-de-fin-en.jpg",downloadName:"sosuites-pub-carte-de-fin-en.jpg",note:"« What will Diane do? » : remplacée par la carte de fin B"}],keyPhrases:{fr:["Amour. Secrets. Vengeance. Une minute par épisode.","Un nouvel épisode chaque jour à 9 h 30.","Épisode 2 : abonne-toi pour ne pas le rater.","Toute la série sur sosuites.com/signer","Créé avec l’IA.","Histoire inspirée de faits réels.","Préviens-moi · l’épisode 2 arrive bientôt","Les 4 premiers épisodes sont gratuits sur sosuites.com."],en:["Love. Lies. Revenge. One minute at a time.","A new episode every day.","Episode 2: follow so you don’t miss it.","Full series at sosuites.com/sign","Made with AI.","Inspired by real events.","Notify me · episode 2 is coming soon","The first 4 episodes are free on sosuites.com."]},doDont:{do:["Le jaune #F6C518 pour le curseur ▍, le nom de qui parle et les boutons ; jamais en fond.","Dans chaque épisode, « SOSUITES▍ » et « Créé avec l’IA. » (EN « Made with AI. ») en haut à gauche ; « Créé avec l’IA. » à la fin de chaque légende, et l’étiquette IA de chaque réseau.","Fin de chaque épisode : la carte B, « ÉPISODE n+1 » et le bouton « + S’abonner » (EN « + Follow ») ; sur le site, « Préviens-moi » (EN « Notify me »).","Légendes : « Série · Épisode n/20 », l’accroche, une question d’avis, « Épisode n+1 : abonne-toi pour ne pas le rater » (EN « Episode n+1: follow so you don’t miss it »), 4 hashtags au plus.","Chaque lien porte son src : <réseau>-<langue>-bio pour une bio, <réseau>-<langue>-<code>-ep<n> pour un épisode. Là où rien ne se clique, l’adresse courte sosuites.com/<mot> en clair, plus « lien en bio » (EN « link in bio »).","LOUIS : « Histoire inspirée de faits réels. » (EN « Inspired by real events. »)."],dont:["Jamais le mot « saison » (EN « season ») : on dit « 20 épisodes », puis 40…","Jamais « BLUE BLOOD » en public : c’est un nom interne, la série se présente par son titre.","Jamais « commente », « like », « partage » (EN « comment », « like », « share »), ni « si on atteint… », ni une date promise pour l’épisode suivant.","Jamais meta-fr ni meta-en dans un lien organique : ils sont réservés à la pub payante.","Rien sur les visages ni sur les corps : ni texte, ni pastille, ni titre.","Pas de logo avec un point (« SOSUITES. » = l’ancienne marque), plus de signature « Écris la suite▍ » (EN « Write what happens next▍ ») sur les nouveaux visuels."]},templatesIntro:{fr:"Les visuels d’aujourd’hui (11/12) : l’image d’un épisode et la carte de fin B, version réseaux et version site, tirées de « Fais-la signer », épisode 1 ; les bannières YouTube et X et les couvertures Facebook du kit des 10 comptes, en français et en anglais. En bas, les visuels de novembre, marqués « ancien ».",en:"Today’s visuals (11/12): an episode frame and end card B, social and site versions, from “Make Her Sign”, episode 1; the YouTube and X banners and the Facebook covers of the 10-account kit, in French and English. Below, the November visuals, marked “old”."},templates:[{id:"episode-image",group:"Épisodes (11/12)",title:"IMAGE D’UN ÉPISODE",band:"#0A0A0B",picto:"▍ épisode",what:"Plein écran 9:16. En haut à gauche, « SOSUITES▍ » et « Créé avec l’IA. » du premier au dernier plan. En bas, le nom de qui parle en jaune (et son rôle), la réplique en ivoire qui s’écrit au rythme de la voix.",when:"Chaque épisode : 60 s pile, 12 clips de 5 s, posté à 9 h 30 sur les 10 comptes et importé sur le site.",copyHook:{fr:"Fais-la signer · Épisode 1/20 — Son père veut la banque de Nina. Le prix : l’épouser sans l’aimer. Vous lui pardonneriez ?",en:"Make Her Sign · Episode 1/20 — His father wants her bank. The price: marry her without loving her. Would you forgive him?"},formats:"1080×1920 (9:16) · MP4 · 60,000 s",previews:[{lang:"fr",label:"Fais-la signer · épisode 1",url:"/meeting/brand/sosuites-episode-image.jpg",portrait:!0},{lang:"en",label:"Make Her Sign · Episode 1",url:"/meeting/brand/sosuites-episode-image-en.jpg",portrait:!0}]},{id:"carte-b-reseaux",group:"Épisodes (11/12)",title:"CARTE DE FIN B · RÉSEAUX",band:"#0A0A0B",picto:"+ S’abonner",what:"De 57 à 60 s : la dernière image reste, le titre, « ÉPISODE 2 » se tape lettre à lettre, le bouton jaune « + S’abonner » arrive et un doigt le tape (« ✓ Abonné »), « pour ne pas le rater ». Ni question, ni demande de like, de commentaire ou de partage.",when:"Fin de chaque épisode posté sur Instagram, TikTok, YouTube, Facebook et X. La légende dit la même chose (onglet Guide → Liens et suivi).",copyHook:{fr:"Épisode 2 : abonne-toi pour ne pas le rater. Toute la série sur sosuites.com/signer",en:"Episode 2: follow so you don’t miss it. Full series at sosuites.com/sign"},urlHint:"https://sosuites.com/<mot>?src=<réseau>-<langue>-<code>-ep<n>",formats:"3,0 s à la fin de l’épisode · 1080×1920",previews:[{lang:"fr",label:"Carte B · S’abonner",url:"/meeting/brand/sosuites-carte-b-reseaux.jpg",portrait:!0},{lang:"en",label:"Carte B · Follow",url:"/meeting/brand/sosuites-carte-b-reseaux-en.jpg",portrait:!0}]},{id:"carte-b-site",group:"Épisodes (11/12)",title:"CARTE DE FIN B · SITE",band:"#0A0A0B",picto:"🔔 Préviens-moi",what:"La même carte, version sosuites.com : « 🔔 Préviens-moi » → « ✓ C’est noté », « l’épisode 2 arrive bientôt ». Le vrai bouton « Préviens-moi » est sous le lecteur, juste après la vidéo.",when:"Fin de chaque épisode importé sur le site.",copyHook:{fr:"Préviens-moi · l’épisode 2 arrive bientôt",en:"Notify me · episode 2 is coming soon"},formats:"3,0 s à la fin de l’épisode · 1080×1920",previews:[{lang:"fr",label:"Carte B · Préviens-moi",url:"/meeting/brand/sosuites-carte-b-site.jpg",portrait:!0},{lang:"en",label:"Carte B · Notify me",url:"/meeting/brand/sosuites-carte-b-site-en.jpg",portrait:!0}]},{id:"banniere-yt-slogan",group:"Profils et liens (kit du 11/12)",title:"BANNIÈRE YOUTUBE",band:"#0A0A0B",picto:"▶ chaîne",what:"Une image de chaque série de part et d’autre ; au centre SOSUITES▍, le slogan proposé et « Un nouvel épisode chaque jour · sosuites.com » (« New episode every day »), dans la zone visible sur téléphone.",when:"Une fois par chaîne, dans YouTube Studio → Personnalisation, avec la description et le lien de l’onglet Guide → Comptes réseaux.",copyHook:{fr:"Amour. Secrets. Vengeance. Une minute par épisode.",en:"Love. Lies. Revenge. One minute at a time."},urlHint:"https://sosuites.com/?src=yt-fr-bio · https://sosuites.com/?src=yt-en-bio&lang=en",formats:"2560×1440 (zone sûre 1546×423)",previews:[{lang:"fr",label:"Chaîne « Sosuites »",url:"/meeting/brand/sosuites-banniere-youtube-slogan-2560x1440.jpg"},{lang:"en",label:"Chaîne @sosuites_com",url:"/meeting/brand/sosuites-banniere-youtube-slogan-2560x1440-en.jpg"}]},{id:"banniere-x-slogan",group:"Profils et liens (kit du 11/12)",title:"BANNIÈRE X",band:"#0A0A0B",picto:"▭ en-tête",what:"L’en-tête du profil X : le slogan au centre, une image de chaque série de part et d’autre ; la photo de profil est l’avatar S▍.",when:"Une fois par compte, @sosuites et @sosuites_com.",urlHint:"https://sosuites.com/?src=x-fr · https://sosuites.com/?src=x-en&lang=en",formats:"1500×500",previews:[{lang:"fr",label:"@sosuites",url:"/meeting/brand/sosuites-banniere-x-slogan-1500x500.jpg"},{lang:"en",label:"@sosuites_com",url:"/meeting/brand/sosuites-banniere-x-slogan-1500x500-en.jpg"}]},{id:"couverture-fb-slogan",group:"Profils et liens (kit du 11/12)",title:"COUVERTURE FACEBOOK",band:"#0A0A0B",picto:"▭ page",what:"La photo de couverture de chaque page : le slogan au centre, deux séries de part et d’autre.",when:"Une fois par page, la page SOSUITES et la page @sosuites.com.",urlHint:"https://sosuites.com/?src=fb-fr · https://sosuites.com/?src=fb-en&lang=en",formats:"1640×624",previews:[{lang:"fr",label:"Page SOSUITES",url:"/meeting/brand/sosuites-couverture-facebook-slogan-1640x624.jpg"},{lang:"en",label:"Page @sosuites.com",url:"/meeting/brand/sosuites-couverture-facebook-slogan-1640x624-en.jpg"}]},{id:"partage",group:"Profils et liens (kit du 11/12)",title:"APERÇU DE LIEN",band:"#0A0A0B",picto:"🔗 lien",what:"L’image affichée quand on partage sosuites.com (WhatsApp, X, LinkedIn, iMessage…). Celle que le site sert aujourd’hui porte encore la signature de novembre.",when:"Automatique sur l’accueil.",formats:"1200×630",previews:[{lang:"fr",label:"Aperçu de l’accueil",url:"/meeting/brand/sosuites-partage-1200x630.png"},{lang:"en",label:"Aperçu de l’accueil",url:"/meeting/brand/sosuites-partage-1200x630-en.png"}]},{id:"banniere",group:"Ancien · visuels de novembre (« Écris la suite▍ »)",title:"ANCIEN · BANNIÈRE X",band:"#64748b",picto:"▭ en-tête",what:"L’en-tête du profil X de novembre, avec l’ancienne signature. Remplacé par la bannière X du kit du 11/12.",when:"Plus à poser telle quelle.",formats:"1500×500",previews:[{lang:"fr",label:"Bannière",url:"/meeting/brand/sosuites-banniere-x-1500x500.png"},{lang:"en",label:"Bannière",url:"/meeting/brand/sosuites-banniere-x-1500x500-en.png"}]},{id:"banniere-yt",group:"Ancien · visuels de novembre (« Écris la suite▍ »)",title:"ANCIEN · BANNIÈRE YOUTUBE",band:"#64748b",picto:"▶ chaîne",what:"La bannière de novembre, avec l’ancienne signature. Remplacée par la bannière YouTube du kit du 11/12.",when:"Plus à poser telle quelle.",formats:"2560×1440 (zone sûre 1546×423)",previews:[{lang:"fr",label:"Bannière YouTube",url:"/meeting/brand/sosuites-banniere-youtube-2560x1440.png"},{lang:"en",label:"Bannière YouTube",url:"/meeting/brand/sosuites-banniere-youtube-2560x1440-en.png"}]},{id:"post-ig",group:"Ancien · visuels de novembre (« Écris la suite▍ »)",title:"ANCIEN · POST INSTAGRAM ÉPINGLÉ",band:"#64748b",picto:"▦ grille",what:"Le post d’en-tête de novembre. Aujourd’hui, on épingle l’épisode 1 de chaque série.",when:"Plus à poser.",formats:"1080×1350 (4:5)",previews:[{lang:"fr",label:"Post épinglé",url:"/meeting/brand/sosuites-post-instagram-1080x1350.png",portrait:!0},{lang:"en",label:"Post épinglé",url:"/meeting/brand/sosuites-post-instagram-1080x1350-en.png",portrait:!0}]},{id:"couverture",group:"Ancien · visuels de novembre (« Écris la suite▍ »)",title:"ANCIEN · COUVERTURE TIKTOK · REELS · SHORTS",band:"#64748b",picto:"▯ 9:16",what:"La couverture de novembre. Un épisode prend aujourd’hui une image de son film, avec un visage.",when:"Plus à poser.",formats:"1080×1920 (9:16)",previews:[{lang:"fr",label:"Couverture",url:"/meeting/brand/sosuites-couverture-1080x1920.png",portrait:!0},{lang:"en",label:"Couverture",url:"/meeting/brand/sosuites-couverture-1080x1920-en.png",portrait:!0}]},{id:"signature-email",group:"Ancien · visuels de novembre (« Écris la suite▍ »)",title:"ANCIEN · SIGNATURE E-MAIL",band:"#64748b",picto:"✉ mail",what:"La signature en bloc de novembre, à 360 px de large. À refaire avec le slogan une fois validé.",when:"En attendant, la française pour les contacts francophones, l’anglaise pour les autres.",formats:"PNG 1072 px de large (affiché à 360 px)",previews:[{lang:"fr",label:"Signature",url:"/meeting/brand/sosuites-signature-email.png"},{lang:"en",label:"Signature",url:"/meeting/brand/sosuites-signature-email-en.png"}]},{id:"pub-clip",group:"Ancien · pub « curseur » de Valmont (novembre)",title:"ANCIEN · CLIP DE LA PUB",band:"#64748b",picto:"▍ curseur",what:"La pub « curseur » de Valmont : portrait rond, nom en jaune, réplique qui s’écrit. Remplacée par l’image d’un épisode (plus haut).",when:"Plus à utiliser.",formats:"1080×1920 (9:16)",previews:[{lang:"fr",label:"Le Contrat Valmont · épisode 1",url:"/meeting/brand/sosuites-pub-clip.jpg",portrait:!0},{lang:"en",label:"The Valmont Contract · Episode 1",url:"/meeting/brand/sosuites-pub-clip-en.jpg",portrait:!0}]},{id:"pub-fin",group:"Ancien · pub « curseur » de Valmont (novembre)",title:"ANCIEN · CARTE « QUESTION »",band:"#64748b",picto:"▶ la suite",what:"L’ancienne carte de fin : la question, la promesse, l’adresse courte /valmont. Remplacée par la carte de fin B : plus de question à la fin.",when:"Plus à utiliser.",formats:"1080×1920",previews:[{lang:"fr",label:"Carte « question »",url:"/meeting/brand/sosuites-pub-carte-de-fin.jpg",portrait:!0},{lang:"en",label:"Carte « question »",url:"/meeting/brand/sosuites-pub-carte-de-fin-en.jpg",portrait:!0}]}],packs:[{name:"Pièces",price:"550 = 4,99 € · 1 150 = 9,99 € · 3 000 = 19,99 €",commission:"Un épisode = 60 pièces",pitch:"Les 4 premiers épisodes de chaque série sont gratuits ; le mur est à l’épisode 5, qu’on débloque avec des pièces."},{name:"Pass semaine",price:"19,99 € / semaine",commission:"Résiliable à tout moment",pitch:"Tout regarder, toutes les séries, tant que le pass court."},{name:"Mes séries",price:"720 pièces l’épisode",commission:"12 clips écrits sur ton idée et tournés par le studio",pitch:"Les clients écrivent et commandent leur propre série."}],partners:[],emergency:null,socialTone:{fr:"Une scène qui accroche, coupée sur le rebondissement. Dans la légende : « Série · Épisode n/20 », l’accroche, une question d’avis, « Épisode n+1 : abonne-toi pour ne pas le rater », l’adresse de la série et « Créé avec l’IA. », 4 hashtags au plus. Jamais « commente », « like », « partage », ni le mot « saison ».",en:"A gripping scene, cut on the twist. In the caption: “Series · Episode n/20”, the hook, an opinion question, “Episode n+1: follow so you don’t miss it”, the series address and “Made with AI.”, 4 hashtags at most. Never “comment”, “like”, “share”, nor the word “season”."},guide:{intro:"Commence par la synthèse : le modèle du 11/12 en une page. Ensuite, les 10 comptes (bios et liens de bio prêts à copier), puis « Liens et suivi » : les src, les adresses courtes, ce qui se clique où et les textes de chaque épisode. Ce qui attend ta décision porte la mention « À valider par Alexandre ».",tabs:Se.map(e=>({...e,md:{synthese:Ne,comptes:Re,liens:Ve,pub:Be}[e.id]}))}}};function He(e){const s=((e==null?void 0:e.tenant_slug)||(e==null?void 0:e.slug)||"").toLowerCase();return s.includes("maximum")||s.includes("maxi")?_["maximum-insurance"]:s.includes("proplace")?_.proplace:s.includes("sosuites")?_.sosuites:{name:(e==null?void 0:e.label)||"Fonds",short:(e==null?void 0:e.label)||"Brand",site:"",tagline:{fr:"À renseigner",en:"To be filled"},subtagline:{fr:"Brand kit non encore peuplé pour ce tenant.",en:"Brand kit not yet filled for this tenant."},positioning:{fr:["Compléter le kit brand de ce fonds."],en:["Fill this fund brand kit."]},uvp:{fr:[],en:[]},colors:[{name:"Accent",hex:(e==null?void 0:e.accent)||"#0f172a",role:"Couleur cockpit"}],fonts:[],logoMark:"—",assets:[],keyPhrases:{fr:[],en:[]},doDont:{do:[],dont:[]},templatesIntro:{fr:"Aucun kit brand peuplé pour ce tenant. Choisis Proplace corpdev ou Maximum Insurance dans le menu.",en:"No brand kit filled for this tenant. Pick Proplace corpdev or Maximum Insurance in the dropdown."},templates:[],packs:[],partners:[],emergency:null,socialTone:{fr:"",en:""}}}function rn({fundSlug:e}){var b,h,j,I,k,w;const{tenants:s,tenant:a,setSlug:t}=me(e),[r,i]=c.useState("overview"),[l,o]=c.useState("fr"),[d,u]=c.useState("both"),m=(a==null?void 0:a.accent)||"#0f172a",g=c.useMemo(()=>He(a),[a]),y=qe(g,ze),f=y.some(x=>x.id===r)?r:"overview",S=x=>{o(x),u(x)};return n.jsxs("div",{children:[n.jsx(ge,{tenant:a,tenants:s,onChange:t,moteur:"brand",cockpitFundSlug:e}),n.jsxs("div",{style:{...p.hero,borderLeftColor:((h=(b=g.colors)==null?void 0:b[0])==null?void 0:h.hex)||m,background:(a==null?void 0:a.accentSoft)||"#f8fafc"},children:[n.jsxs("div",{style:{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"},children:[n.jsxs("div",{children:[n.jsxs("div",{style:{fontSize:11.5,fontWeight:700,color:"#64748b",letterSpacing:.4},children:["BRAND GUIDELINES · ",g.short]}),n.jsx("div",{style:{fontSize:22,fontWeight:800,color:m,marginTop:4},children:g.name}),n.jsx("div",{style:{fontSize:14.5,fontWeight:600,color:"#0f172a",marginTop:6},children:((j=g.tagline)==null?void 0:j[l])||((I=g.tagline)==null?void 0:I.fr)}),n.jsx("div",{style:{fontSize:13,color:"#475569",marginTop:4},children:((k=g.subtagline)==null?void 0:k[l])||((w=g.subtagline)==null?void 0:w.fr)})]}),n.jsx("div",{style:{display:"flex",gap:8,alignItems:"flex-start"},children:["fr","en"].map(x=>n.jsx("button",{type:"button",onClick:()=>S(x),style:l===x?{...p.langOn,background:m,borderColor:m}:p.langOff,children:x.toUpperCase()},x))})]}),n.jsxs("p",{style:{margin:"12px 0 0",fontSize:12.5,color:"#475569",lineHeight:1.55},children:["Tout ce qu'il faut pour ",n.jsx("b",{children:"mettre la marque en valeur partout"})," : charte, codes couleur, logos, textes clés, UVP, templates de posts. Change de fonds en haut → le kit suit (multi-tenant)."]})]}),n.jsx("div",{style:{...p.tabs,borderBottomColor:(a==null?void 0:a.accentBorder)||"#e2e8f0"},role:"tablist",children:y.map(x=>n.jsx("button",{type:"button",role:"tab","aria-selected":f===x.id,onClick:()=>i(x.id),style:f===x.id?{...p.tabActive,background:m,borderColor:m}:p.tab,children:x.label},x.id))}),f==="overview"&&n.jsx(Xe,{kit:g,lang:l,accent:m}),f==="colors"&&n.jsx(Ye,{kit:g,accent:m}),f==="logo"&&n.jsx($e,{kit:g,accent:m,visLang:d,onVisLang:u}),f==="voice"&&n.jsx(Je,{kit:g,lang:l,accent:m}),f==="templates"&&n.jsx(en,{kit:g,accent:m,lang:l,visLang:d,onVisLang:u}),f==="offer"&&n.jsx(nn,{kit:g,lang:l,accent:m}),f==="guide"&&n.jsx(Ue,{guide:g.guide,accent:m})]})}function Xe({kit:e,lang:s,accent:a}){var i,l,o,d,u,m,g,y,f,S;const t=((i=e.positioning)==null?void 0:i[s])||((l=e.positioning)==null?void 0:l.fr)||[],r=((o=e.uvp)==null?void 0:o[s])||((d=e.uvp)==null?void 0:d.fr)||[];return n.jsxs("div",{style:{display:"grid",gap:14},children:[n.jsx(q,{title:"Positionnement",accent:a,children:n.jsx("ul",{style:p.ul,children:t.map(b=>n.jsx("li",{children:b},b))})}),n.jsx(q,{title:"Proposition de valeur unique",accent:a,children:r.length===0?n.jsx(R,{children:"Pas encore d'UVP pour ce tenant."}):n.jsx("ul",{style:p.ul,children:r.map(b=>n.jsx("li",{children:b},b))})}),((u=e.socialTone)==null?void 0:u[s])&&n.jsx(q,{title:"Ton réseaux / contenus",accent:a,children:n.jsx("p",{style:p.p,children:e.socialTone[s]})}),(g=(m=e.doDont)==null?void 0:m.do)!=null&&g.length||(f=(y=e.doDont)==null?void 0:y.dont)!=null&&f.length?n.jsxs("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12},children:[n.jsx(q,{title:"À faire",accent:"#166534",children:n.jsx("ul",{style:p.ul,children:(e.doDont.do||[]).map(b=>n.jsx("li",{children:b},b))})}),n.jsx(q,{title:"À éviter",accent:"#b91c1c",children:n.jsx("ul",{style:p.ul,children:(e.doDont.dont||[]).map(b=>n.jsx("li",{children:b},b))})})]}):null,((S=e.partners)==null?void 0:S.length)>0&&n.jsx(q,{title:"Partenaires & preuves",accent:a,children:n.jsx("ul",{style:p.ul,children:e.partners.map(b=>n.jsx("li",{children:b},b))})})]})}function Ye({kit:e,accent:s}){var t;const a=e.colors||[];return n.jsxs("div",{children:[n.jsxs("p",{style:p.note,children:["Clique une pastille pour copier le hex. Ces codes sont la source de vérité (site + posts + emails). Le cockpit utilise une accent tenant différente pour distinguer les fonds dans le multi-tenant (violet MI, ardoise Proplace) — la charte publique reste ",n.jsx("b",{children:"le rouge #ec3013"})," pour Maximum Insurance et",n.jsx("b",{children:" le vert #4AC67F + encre #0A0A0A"})," pour Proplace."]}),n.jsx("div",{style:p.colorGrid,children:a.map(r=>n.jsxs("button",{type:"button",title:"Copier",onClick:()=>{var i;try{(i=navigator.clipboard)==null||i.writeText(r.hex)}catch{}},style:p.colorCard,children:[n.jsx("div",{style:{height:56,borderRadius:8,background:r.hex,border:"1px solid rgba(0,0,0,0.08)"}}),n.jsx("div",{style:{marginTop:8,fontWeight:800,fontSize:13,color:"#0f172a"},children:r.name}),n.jsx("div",{style:{fontFamily:"ui-monospace, monospace",fontSize:12.5,color:s,fontWeight:700},children:r.hex}),n.jsx("div",{style:{fontSize:11.5,color:"#64748b",marginTop:4,lineHeight:1.4},children:r.role})]},r.hex+r.name))}),((t=e.fonts)==null?void 0:t.length)>0&&n.jsx(q,{title:"Typographie",accent:s,children:e.fonts.map(r=>n.jsxs("div",{style:{marginBottom:8},children:[n.jsx("b",{children:r.name}),n.jsxs("span",{style:{color:"#64748b"},children:[" · ",r.weight]}),n.jsx("div",{style:{fontSize:12.5,color:"#475569"},children:r.use})]},r.name))})]})}function de({kit:e,visLang:s,onVisLang:a,accent:t}){return!ne(e)||!a?null:n.jsxs("div",{style:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"},role:"group","aria-label":"Langue des visuels",children:[n.jsx("span",{style:{fontSize:12,fontWeight:800,color:"#64748b",letterSpacing:.4},children:"VISUELS"}),he.map(r=>n.jsx("button",{type:"button","aria-pressed":s===r.id,onClick:()=>a(r.id),style:s===r.id?{...p.langOn,background:t,borderColor:t}:p.langOff,children:r.label},r.id))]})}function We({item:e}){const s=N(e);return s?n.jsx("span",{style:{display:"inline-block",marginRight:6,padding:"1px 6px",borderRadius:4,fontSize:10.5,fontWeight:800,letterSpacing:.4,verticalAlign:1,color:s==="en"?"#0A0A0B":"#fff",background:s==="en"?"#F6C518":"#334155"},children:s.toUpperCase()}):null}function $e({kit:e,accent:s,visLang:a="both",onVisLang:t}){const[r,i]=c.useState(null),l=ee(e.assets,a),o=(e.name||"").toLowerCase().includes("maximum"),d=(e.name||"").toLowerCase()==="proplace";return n.jsxs("div",{style:{display:"grid",gap:14},children:[n.jsxs(q,{title:"Signature logo",accent:s,children:[n.jsx("p",{style:p.p,children:e.logoMark}),(e.logoPreviews||[]).length>0&&n.jsx("div",{style:{display:"flex",gap:12,flexWrap:"wrap",marginTop:12},children:e.logoPreviews.map(u=>n.jsxs("div",{style:{display:"grid",gap:6,justifyItems:"start"},children:[n.jsx("button",{type:"button",onClick:()=>i({type:"img",url:u.src,label:u.label,bg:{background:u.bg}}),title:"Voir en grand",style:{padding:"20px 28px",background:u.bg,border:"1px solid #e2e8f0",borderRadius:8,display:"inline-flex",alignItems:"center",cursor:"zoom-in"},children:n.jsx("img",{src:u.src,alt:`${e.name} — ${u.label}`,style:{height:u.height||44,width:"auto",display:"block",borderRadius:u.round?"50%":0}})}),n.jsxs("button",{type:"button",onClick:()=>O(u.src,u.downloadName),style:p.btnGhost,children:["Télécharger · ",u.label]})]},u.src))}),d&&n.jsxs("div",{style:{display:"flex",gap:12,flexWrap:"wrap",marginTop:12},children:[n.jsx("div",{style:{padding:"20px 28px",background:"#fff",border:"1px solid #E8E8E4",display:"inline-flex",alignItems:"center"},children:n.jsx("img",{src:"https://proplace.co/logo.png",alt:"Proplace — wordmark",style:{height:44,display:"block"}})}),n.jsxs("div",{style:{padding:"20px 28px",background:"#0f1f33",border:"1px solid #0f1f33",display:"inline-flex",alignItems:"center",gap:16},children:[n.jsx("img",{src:"https://proplace.co/logo.png",alt:"Proplace — version blanche sur navy",style:{height:32,display:"block",filter:"brightness(0) invert(1)",opacity:.92}}),n.jsx("img",{src:"https://proplace.co/favicon.png",alt:"Favicon — sourire seul",style:{height:24,display:"block"}})]})]}),o&&n.jsxs("div",{style:{marginTop:12},children:[n.jsx("div",{style:{padding:"28px 32px",background:"#ffffff",border:"1px solid #e2e8f0",borderRadius:8,display:"inline-flex",alignItems:"center",boxShadow:"inset 0 0 0 1px #fff"},children:n.jsx("img",{src:G,alt:"Maximum Insurance — signature logo fond blanc",style:{height:56,width:"auto",maxWidth:"100%",display:"block",background:"#ffffff"}})}),n.jsxs("div",{style:{display:"flex",gap:8,flexWrap:"wrap",marginTop:12},children:[n.jsx("button",{type:"button",onClick:()=>O(G,"maximum-insurance-logo-fond-blanc.png"),style:{...p.btnPrimary,background:s,borderColor:s},children:"Télécharger PNG · fond blanc"}),n.jsx("button",{type:"button",onClick:()=>O(re,"maximum-insurance-logo-fond-blanc.svg"),style:p.btnGhost,children:"Télécharger SVG · fond blanc"})]}),n.jsx("p",{style:{...p.p,marginTop:8,color:"#64748b",fontSize:12.5},children:"Fond #ffffff cuit dans le fichier — prêt pour signature mail, Word, deck."})]})]}),n.jsxs(q,{title:"Assets prêts à l'emploi",accent:s,children:[ne(e)&&n.jsx("div",{style:{marginBottom:10},children:n.jsx(de,{kit:e,visLang:a,onVisLang:t,accent:s})}),l.length===0?n.jsx(R,{children:"Aucun asset listé pour ce tenant."}):n.jsx("div",{style:{display:"grid",gap:8},children:l.map(u=>n.jsxs("div",{style:p.assetRow,children:[xe(u.url)&&n.jsx(Ge,{url:u.url,label:u.label,dark:u.previewBg==="dark",onOpen:i}),n.jsxs("div",{style:{flex:1,minWidth:180},children:[n.jsxs("div",{style:{fontWeight:700,fontSize:13.5},children:[n.jsx(We,{item:u}),u.label]}),n.jsx("div",{style:{fontSize:12,color:"#64748b"},children:u.note}),n.jsx("div",{style:{fontSize:11.5,color:"#94a3b8",marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"},children:u.url})]}),u.url&&!u.url.startsWith("tel:")&&n.jsxs("div",{style:{display:"flex",gap:8,flexShrink:0},children:[u.downloadName&&n.jsx("button",{type:"button",onClick:()=>O(u.url,u.downloadName),style:{...p.btnPrimary,background:s,borderColor:s},children:"Télécharger"}),n.jsx("a",{href:u.url,target:"_blank",rel:"noreferrer",style:u.downloadName?{...p.btnGhost,textDecoration:"none"}:{...p.btnPrimary,background:s,borderColor:s,textDecoration:"none"},children:"Ouvrir"})]})]},u.url+u.label))})]}),o&&n.jsx(q,{title:"Usages recommandés",accent:s,children:n.jsxs("ul",{style:p.ul,children:[n.jsxs("li",{children:[n.jsx("b",{children:"Carte de visite / Welcome Kit"})," — logo ink sur fond clair, QR urgence, n° police 20 00 479."]}),n.jsxs("li",{children:[n.jsx("b",{children:"Bannière LinkedIn / X"})," — fond #f3f2f2 ou #201e1d, wordmark, tagline EN ou FR, jamais photo stock générique « plage »."]}),n.jsxs("li",{children:[n.jsx("b",{children:"Bandeau email"})," — MAXIMUM",n.jsx("span",{style:{background:"#ec3013",color:"#fff",padding:"0 3px"},children:"+"}),"INSURANCE + filet #201e1d."]}),n.jsxs("li",{children:[n.jsx("b",{children:"Pub / ads"})," — un chiffre (niveau, coût rapatriement, 1,5 M) + CTA rouge + lien fiche pays."]}),n.jsxs("li",{children:[n.jsx("b",{children:"Posts quotidiens"})," — les 3 templates API ci-dessus (risk / event / zoom), jamais un collage manuel."]})]})}),n.jsx(ce,{item:r,onClose:()=>i(null)})]})}function Je({kit:e,lang:s,accent:a}){var r,i;const t=((r=e.keyPhrases)==null?void 0:r[s])||((i=e.keyPhrases)==null?void 0:i.fr)||[];return n.jsxs("div",{style:{display:"grid",gap:14},children:[n.jsxs(q,{title:"Textes clés à répéter",accent:a,children:[n.jsx("p",{style:{...p.note,marginTop:0},children:"Ces formules sont la « mémoire de marque ». Les coller telles quelles dans posts, decks, mails partenaires, pages — la répétition crée la valeur."}),t.length===0?n.jsx(R,{children:"Pas encore de formules pour ce tenant."}):n.jsx("div",{style:{display:"grid",gap:8},children:t.map(l=>n.jsxs("button",{type:"button",style:p.phrase,title:"Copier",onClick:()=>{var o;try{(o=navigator.clipboard)==null||o.writeText(l)}catch{}},children:[n.jsx("span",{style:{flex:1,textAlign:"left"},children:l}),n.jsx("span",{style:{fontSize:11,color:"#94a3b8",fontWeight:700},children:"COPIER"})]},l))})]}),e.emergency&&n.jsxs(q,{title:"Contact urgence (toujours visible)",accent:"#ec3013",children:[n.jsx("div",{style:{fontSize:18,fontWeight:800},children:e.emergency.phone}),n.jsx("div",{style:{fontSize:13.5,color:"#475569"},children:e.emergency.email})]})]})}function Ke(e,s){const a=(e||"").length;return s==="xs"||a>16?52:s==="sm"||a>10?72:96}function z({mock:e,tintId:s,scale:a=.32,onOpen:t,showTintLabel:r=!1}){var I;if(!e)return null;const i=ie(s||e.tint||"t-k"),l=i.id!=="t-w",o=e.band,d=e.media,u=!!((I=d==null?void 0:d.items)!=null&&I.length),m=1200,g=675,y=Ke(e.word,e.word_cls),f="'Archivo Black','Arial Black','Helvetica Neue',Impact,sans-serif",S="'IBM Plex Mono',ui-monospace,monospace",b="'Inter',system-ui,sans-serif",h=(()=>{var k,w,x,T,H,X,Y;return o?o.type==="deal"?n.jsxs("div",{style:{flex:"none",marginTop:18,background:i.bandBg,color:i.bandFg,display:"flex",alignItems:"center",gap:14,padding:"18px 34px"},children:[o.left&&n.jsx("span",{style:{fontFamily:f,fontSize:34,textTransform:"uppercase",letterSpacing:"-0.01em",color:i.bandFg},children:o.left}),o.left&&o.right&&n.jsx("span",{style:{color:i.arrow,fontSize:32,fontWeight:900},children:"→"}),o.right&&n.jsx("span",{style:{fontFamily:f,fontSize:34,textTransform:"uppercase",letterSpacing:"-0.01em",color:i.bandFg},children:o.right}),o.amount&&n.jsx("span",{style:{marginLeft:"auto",fontFamily:f,fontSize:35,color:i.bandFg},children:o.amount})]}):o.type==="rows"&&((k=o.cells)!=null&&k.length)?n.jsx("div",{style:{flex:"none",marginTop:18,background:i.bandBg,color:i.bandFg,display:"flex"},children:o.cells.slice(0,3).map((V,W)=>{const M=String(V.v||"—"),pe=M.length<=6?44:M.length<=12?32:24;return n.jsxs("div",{style:{flex:1,padding:"17px 12px",textAlign:"center",borderRight:W<Math.min(o.cells.length,3)-1?"1px solid #E1E8EF":"none"},children:[n.jsx("b",{style:{display:"block",fontFamily:f,fontSize:pe,lineHeight:1,letterSpacing:"-0.02em",color:i.bandFg,fontWeight:900},children:M}),n.jsx("span",{style:{display:"block",fontSize:13,color:"#42505E",fontWeight:700,marginTop:6},children:V.k})]},`${V.k}-${M}-${W}`)})}):o.type==="quote"&&o.text?n.jsx("div",{style:{flex:"none",marginTop:18,background:i.bandBg,color:i.bandFg,padding:"18px 34px",fontFamily:f,fontSize:32,lineHeight:1.1,textTransform:"uppercase",letterSpacing:"-0.01em"},children:o.text}):o.type==="verdict"?n.jsxs("div",{style:{flex:"none",marginTop:18,display:"flex",background:"#fff"},children:[n.jsxs("div",{style:{flex:1,borderRight:"2px solid #E1E8EF"},children:[n.jsx("div",{style:{padding:"10px 16px",background:"#0A6B3D",color:"#fff",fontFamily:S,fontSize:12,fontWeight:700,letterSpacing:"0.08em"},children:((w=o.ok)==null?void 0:w.title)||"✓ RETENUE"}),n.jsxs("div",{style:{padding:"14px 16px",color:"#42505E",fontSize:15,fontWeight:500},children:[(x=o.ok)==null?void 0:x.body,n.jsx("b",{style:{display:"block",fontFamily:f,fontSize:56,color:"#0B1220",lineHeight:1,marginTop:10},children:(T=o.ok)==null?void 0:T.score})]})]}),n.jsxs("div",{style:{flex:1},children:[n.jsx("div",{style:{padding:"10px 16px",background:"#DC2626",color:"#fff",fontFamily:S,fontSize:12,fontWeight:700,letterSpacing:"0.08em"},children:((H=o.no)==null?void 0:H.title)||"✗ ÉCARTÉE"}),n.jsxs("div",{style:{padding:"14px 16px",color:"#42505E",fontSize:15,fontWeight:500},children:[(X=o.no)==null?void 0:X.body,n.jsx("b",{style:{display:"block",fontFamily:f,fontSize:56,color:"#0B1220",lineHeight:1,marginTop:10},children:(Y=o.no)==null?void 0:Y.score})]})]})]}):null:null})(),j={type:"mock",mock:{...e,tint:i.id},tintId:i.id};return n.jsxs("div",{style:{flex:"none"},children:[r&&n.jsxs("div",{style:{fontSize:11,fontWeight:800,letterSpacing:.5,color:"#64748b",marginBottom:6,textTransform:"uppercase"},children:[i.label," · ",i.id,e.tint===i.id?" · canon":""]}),n.jsx("button",{type:"button",onClick:()=>t&&t(j),title:`Agrandir · ${i.label}`,style:{display:"block",border:l?"1px solid #0f172a":"1px solid #cbd5e1",borderRadius:10,padding:0,background:i.bg,cursor:"zoom-in",overflow:"hidden",width:Math.round(m*a),height:Math.round(g*a),flex:"none",boxShadow:"0 6px 22px rgba(15,23,42,.12)"},children:n.jsxs("div",{style:{width:m,height:g,transform:`scale(${a})`,transformOrigin:"top left",background:i.bg,color:i.fg,fontFamily:b,display:"flex",flexDirection:"column",justifyContent:"flex-end",position:"relative",overflow:"hidden",boxSizing:"border-box",textAlign:"left"},children:[n.jsxs("div",{style:{position:"absolute",top:0,left:0,right:0,zIndex:4,display:"flex",alignItems:"center",gap:14,padding:"24px 34px 0",flexWrap:"wrap"},children:[n.jsxs("span",{style:{display:"inline-flex",alignItems:"center",gap:10,background:"#DC2626",color:"#fff",borderRadius:6,padding:"11px 18px",fontFamily:S,fontSize:20,letterSpacing:"0.18em",fontWeight:700},children:[n.jsx("i",{style:{width:11,height:11,borderRadius:"50%",background:"#fff",display:"block"}}),"LIVE"]}),n.jsx("span",{style:{fontFamily:f,fontSize:42,textTransform:"uppercase",lineHeight:1,letterSpacing:"-0.01em",color:i.fg},children:e.kicker||e.kind}),n.jsx("span",{style:{flex:1}}),n.jsx("span",{style:{fontFamily:S,fontSize:16,letterSpacing:"0.08em",fontWeight:700,color:i.fg,opacity:.7},children:e.date_fr||""})]}),n.jsxs("div",{style:{flex:"none",display:"flex",flexDirection:"row-reverse",alignItems:"center",gap:26,padding:"0 34px",paddingTop:70},children:[u&&n.jsx("div",{style:{display:"flex",flexDirection:d.layout==="duo"?"column":"row",gap:12,width:d.layout==="duo"?250:280,flex:"none"},children:d.items.slice(0,2).map(k=>n.jsxs("div",{style:{position:"relative",borderRadius:12,overflow:"hidden",background:"#0B1220",aspectRatio:d.layout==="duo"?"16/11":"4/3",flex:d.layout==="duo"?1:"none",width:"100%"},children:[n.jsx("img",{src:k.src,alt:k.alt||"",style:{width:"100%",height:"100%",objectFit:"cover",objectPosition:"center",display:"block"}}),k.cap&&n.jsx("span",{style:{position:"absolute",left:0,right:0,bottom:0,background:"rgba(11,18,32,.72)",color:"#fff",fontFamily:S,fontSize:11,letterSpacing:"0.1em",fontWeight:700,padding:"6px 8px",textTransform:"uppercase",textAlign:"center"},children:k.cap})]},k.alt||k.cap||k.src))}),n.jsxs("div",{style:{flex:1,minWidth:0},children:[n.jsx("div",{style:{fontFamily:f,fontSize:y,lineHeight:.98,textTransform:"uppercase",letterSpacing:"-0.015em",color:i.fg,WebkitTextStroke:`2px ${i.fg}`},children:e.word}),e.who&&n.jsx("div",{style:{marginTop:12,fontFamily:S,fontSize:16,letterSpacing:"0.08em",textTransform:"uppercase",fontWeight:700,color:i.fg,opacity:.82},children:e.who}),e.what&&n.jsx("div",{style:{marginTop:10,fontSize:18,lineHeight:1.35,fontWeight:500,color:i.fg,opacity:.9,maxWidth:"36ch"},children:e.what})]})]}),h,n.jsxs("div",{style:{flex:"none",display:"flex",alignItems:"flex-end",justifyContent:"space-between",gap:18,padding:"16px 34px 22px"},children:[n.jsx("span",{style:{fontFamily:S,fontSize:14,letterSpacing:"0.05em",fontWeight:600,color:i.fg,opacity:.7},children:"proplace.co/actualites"}),n.jsx("img",{src:"https://proplace.co/logo.png",alt:"Proplace",style:{height:40,display:"block",filter:l?"brightness(0) invert(1)":"none",opacity:l?.95:1}})]})]})})]})}function Qe({mock:e,scale:s=.28,onOpen:a,highlightCanon:t=!0}){return e?n.jsxs("div",{style:{display:"flex",flexWrap:"wrap",gap:14,alignItems:"flex-start"},children:[D.map(r=>n.jsx(z,{mock:e,tintId:r.id,scale:s,onOpen:a,showTintLabel:!0},r.id)),t&&e.tint&&n.jsxs("div",{style:{width:"100%",fontSize:11.5,color:"#64748b",fontWeight:600,marginTop:2},children:["Teinte canon de production : ",n.jsx("b",{children:ie(e.tint).label})," (",e.tint,"). Les deux autres montrent la même carte sur les fonds de la charte."]})]}):null}function Ze({url:e,label:s,portrait:a,onOpen:t}){const[r,i]=c.useState(!1);return r||!e?n.jsxs("div",{style:{...p.previewFrame,width:a?180:320,height:a?225:180,display:"flex",alignItems:"center",justifyContent:"center",color:"#94a3b8",fontSize:12,fontWeight:600,textAlign:"center",padding:12},children:["Image indisponible",n.jsx("br",{}),n.jsx("span",{style:{fontWeight:500,fontSize:11},children:s})]}):n.jsxs("button",{type:"button",onClick:()=>t&&t({type:"img",url:e,label:s}),title:s||"Agrandir",style:{...p.previewFrame,width:a?180:320,maxWidth:"100%",cursor:"zoom-in",padding:0,border:"none",background:"#0f172a"},children:[n.jsx("img",{src:e,alt:s||"Template post",onError:()=>i(!0),style:{display:"block",width:"100%",height:"auto",maxHeight:a?280:200,objectFit:"contain"}}),s&&n.jsxs("div",{style:{padding:"6px 10px",background:"rgba(15,23,42,.92)",color:"#e2e8f0",fontSize:11.5,fontWeight:700,textAlign:"left"},children:[s," · cliquer pour agrandir"]})]})}function ce({item:e,onClose:s}){var i;const[a,t]=c.useState(!1);if(c.useEffect(()=>{t(!!(e!=null&&e.dark))},[e]),c.useEffect(()=>{if(!e)return;const l=o=>{o.key==="Escape"&&s()};return window.addEventListener("keydown",l),()=>window.removeEventListener("keydown",l)},[e,s]),!e)return null;const r=e.checker?a?ue:le:e.bg||{};return n.jsx("div",{role:"dialog","aria-modal":"true",onClick:s,style:{position:"fixed",inset:0,zIndex:9999,background:"rgba(15,23,42,.88)",display:"flex",alignItems:"center",justifyContent:"center",padding:24,cursor:"zoom-out"},children:n.jsxs("div",{onClick:l=>l.stopPropagation(),style:{maxWidth:"96vw",maxHeight:"92vh"},children:[e.type==="img"&&n.jsx("img",{src:e.url,alt:e.label||"",style:{...r,maxWidth:"96vw",maxHeight:"88vh",display:"block",borderRadius:10,boxShadow:"0 20px 60px rgba(0,0,0,.45)"}}),e.type==="mock"&&n.jsx("div",{style:{background:"#EDF1F5",borderRadius:12,padding:16,overflow:"auto",maxHeight:"88vh"},children:n.jsx(z,{mock:e.mock,tintId:e.tintId||((i=e.mock)==null?void 0:i.tint),scale:.72})}),n.jsxs("div",{style:{marginTop:12,display:"flex",justifyContent:"center",gap:12,flexWrap:"wrap"},children:[e.checker&&n.jsx("button",{type:"button",onClick:()=>t(l=>!l),style:{color:"#fff",fontWeight:800,fontSize:13,border:"1px solid rgba(255,255,255,.35)",background:"transparent",padding:"8px 14px",borderRadius:8,cursor:"pointer"},children:a?"Voir sur fond clair":"Voir sur fond sombre"}),e.url&&n.jsx("a",{href:e.url,target:"_blank",rel:"noreferrer",style:{color:"#fff",fontWeight:800,fontSize:13,textDecoration:"none",background:"rgba(255,255,255,.15)",padding:"8px 14px",borderRadius:8},children:"Ouvrir l’original ↗"}),n.jsx("button",{type:"button",onClick:s,style:{color:"#fff",fontWeight:800,fontSize:13,border:"1px solid rgba(255,255,255,.35)",background:"transparent",padding:"8px 14px",borderRadius:8,cursor:"pointer"},children:"Fermer"})]})]})})}function en({kit:e,accent:s,lang:a,visLang:t="both",onVisLang:r}){var f,S;const[i,l]=c.useState(null),[o,d]=c.useState({}),u=e.templates||[];if(c.useEffect(()=>{De()},[]),!u.length)return n.jsxs(R,{children:["Pas encore de templates posts pour ",n.jsx("b",{children:e.name||"ce tenant"}),". Sélectionne ",n.jsx("b",{children:"Proplace corpdev"})," ou ",n.jsx("b",{children:"Maximum Insurance"})," dans le menu déroulant en haut de Brand."]});const m=((f=e.templatesIntro)==null?void 0:f[a])||((S=e.templatesIntro)==null?void 0:S.fr)||"Templates de posts — change de fonds dans le menu pour basculer Proplace ↔ Maximum Insurance.",g=[],y=new Map;return u.forEach(b=>{const h=b.group||"Templates";y.has(h)||(y.set(h,[]),g.push(h)),y.get(h).push(b)}),n.jsxs("div",{style:{display:"grid",gap:16},children:[n.jsxs("p",{style:p.note,children:[n.jsxs("b",{children:["Galerie visuelle · ",e.name]})," — ",m," ",n.jsxs("b",{children:[u.length," template",u.length>1?"s":""]}),".",e.name==="Proplace"&&n.jsxs(n.Fragment,{children:[" ","Chaque opération : ",n.jsx("b",{style:{color:"#0E8A4F"},children:"vert"})," · ",n.jsx("b",{style:{color:"#0B1220"},children:"noir"})," · ",n.jsx("b",{style:{color:"#64748b"},children:"blanc"}),"."]})]}),n.jsx(de,{kit:e,visLang:t,onVisLang:r,accent:s}),g.map(b=>n.jsxs("div",{style:{display:"grid",gap:14},children:[g.length>1&&n.jsx("div",{style:{fontSize:12,fontWeight:800,letterSpacing:.7,color:"#64748b",textTransform:"uppercase",borderBottom:"1px solid #e2e8f0",paddingBottom:6},children:b}),y.get(b).map(h=>{const j=fe(h,t),I=be(h.copyHook,t),k=j.length>0||!!h.mock,w=!!o[h.id],x=!!(h.showTints&&h.mock);return n.jsxs("div",{style:{...p.card,borderLeft:`6px solid ${h.band}`,padding:"14px 16px"},children:[n.jsxs("div",{style:{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:12},children:[n.jsxs("span",{style:{background:h.band,color:"#fff",fontWeight:800,fontSize:13,padding:"5px 12px",borderRadius:4},children:[h.picto," ",h.title]}),h.tint&&n.jsx("span",{style:{fontSize:11,fontWeight:700,color:"#64748b",background:"#f1f5f9",border:"1px solid #e2e8f0",padding:"3px 8px",borderRadius:4},children:h.tint}),h.formats&&n.jsx("span",{style:{fontSize:11.5,color:"#94a3b8",fontWeight:600},children:h.formats})]}),k?n.jsxs("div",{style:{display:"grid",gap:14,marginBottom:10},children:[j.length>0&&n.jsxs("div",{children:[n.jsx("div",{style:{fontSize:11,fontWeight:800,letterSpacing:.5,color:"#64748b",textTransform:"uppercase",marginBottom:8},children:"PNG live (production)"}),n.jsx("div",{style:{display:"flex",flexWrap:"wrap",gap:14,alignItems:"flex-start"},children:j.map(T=>n.jsx(Ze,{url:T.url,label:ve(T),portrait:!!T.portrait,onOpen:l},T.url+(T.label||"")))})]}),h.mock&&n.jsxs("div",{children:[n.jsx("div",{style:{fontSize:11,fontWeight:800,letterSpacing:.5,color:"#64748b",textTransform:"uppercase",marginBottom:8},children:x?"Maquette HTML · 3 teintes (vert · noir · blanc) — cliquer pour agrandir":"Maquette HTML — cliquer pour agrandir"}),x?n.jsx(Qe,{mock:h.mock,scale:.28,onOpen:l}):n.jsx(z,{mock:h.mock,tintId:h.mock.tint,scale:.34,onOpen:l,showTintLabel:!0})]})]}):n.jsx("div",{style:p.vide,children:"Pas encore de visuel pour ce template."}),n.jsx("p",{style:{...p.p,marginTop:4,marginBottom:0},children:h.what}),n.jsx("button",{type:"button",onClick:()=>d(T=>({...T,[h.id]:!T[h.id]})),style:{marginTop:10,background:"none",border:"none",padding:0,color:s,fontWeight:800,fontSize:12.5,cursor:"pointer"},children:w?"▾ Masquer le détail technique":"▸ Détail technique (quand / hook / URL)"}),w&&n.jsxs("div",{style:{marginTop:10},children:[n.jsxs("p",{style:p.p,children:[n.jsx("b",{children:"Quand :"})," ",h.when]}),I.map(T=>n.jsxs("p",{style:p.p,children:[n.jsxs("b",{children:["Hook copy",T.lang?` (${T.lang.toUpperCase()})`:""," :"]})," ",n.jsx("em",{children:T.text})]},T.lang+T.text)),h.urlHint&&n.jsx("code",{style:p.code,children:h.urlHint})]})]},h.id)})]},b)),n.jsx(ce,{item:i,onClose:()=>l(null)})]})}function nn({kit:e,lang:s,accent:a}){var l,o;const t=e.packs||[],r=((l=e.uvp)==null?void 0:l[s])||((o=e.uvp)==null?void 0:o.fr)||[],i=(e.name||"").toLowerCase().includes("maximum");return n.jsxs("div",{style:{display:"grid",gap:14},children:[t.length>0&&n.jsx("div",{style:{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(240px, 1fr))",gap:12},children:t.map(d=>n.jsxs("div",{style:{...p.card,borderTop:`4px solid ${a}`},children:[n.jsx("div",{style:{fontSize:16,fontWeight:800},children:d.name}),n.jsx("div",{style:{fontSize:20,fontWeight:800,color:a,margin:"8px 0"},children:d.price}),n.jsx("div",{style:{fontSize:12.5,color:"#64748b",fontWeight:700},children:d.commission}),n.jsx("p",{style:{...p.p,marginTop:10},children:d.pitch})]},d.name))}),n.jsx(q,{title:"Pourquoi ça met de la valeur partout",accent:a,children:n.jsxs("ul",{style:p.ul,children:[i?n.jsxs(n.Fragment,{children:[n.jsxs("li",{children:["Chaque post inbound renvoie à une ",n.jsx("b",{children:"fiche pays officielle"})," → SEO + preuve + lead."]}),n.jsxs("li",{children:["Les couleurs / formules identiques site · email · social · deck → ",n.jsx("b",{children:"reconnaissance instantanée"}),"."]}),n.jsxs("li",{children:["Les 3 templates racontent une histoire différente (changement / live / focus) → ",n.jsx("b",{children:"anti-fatigue"})," audience."]}),n.jsxs("li",{children:["UVP chiffrée (1,5 M, illimité, 20 000 CHF, 24/7) → ",n.jsx("b",{children:"mémorable"})," en 3 secondes."]}),n.jsx("li",{children:"Courtiers : commission claire 20 % → le brand kit leur donne les arguments à coller."})]}):n.jsxs(n.Fragment,{children:[n.jsxs("li",{children:["Chaque post s'ancre dans une ",n.jsx("b",{children:"opération réelle"})," (montant, secteur, source) → preuve + SEO /actualites."]}),n.jsxs("li",{children:["Même carte web · PNG social · article (card_spec unique) → ",n.jsx("b",{children:"zéro divergence"})," de design."]}),n.jsxs("li",{children:["Teintes + kickers distincts (M&A noir · levées vert · en cours blanc) → ",n.jsx("b",{children:"scan immédiat"})," dans le fil."]}),n.jsx("li",{children:"Autopost ma_9h / vc_14h / research_18h / signal_11h → rythme éditorial sans filler."}),n.jsx("li",{children:"OS vs Plus : le brand kit donne le pitch exact à coller en post-call et en pub."})]}),(r||[]).slice(0,2).map(d=>n.jsx("li",{children:d},d))]})}),e.site&&n.jsxs("a",{href:e.site,target:"_blank",rel:"noreferrer",style:{...p.btnPrimary,background:a,borderColor:a,textDecoration:"none",display:"inline-block",width:"fit-content"},children:["Ouvrir le site ",e.name," →"]})]})}function q({title:e,accent:s,children:a}){return n.jsxs("section",{style:{...p.card,borderLeft:`4px solid ${s||"#0f172a"}`},children:[n.jsx("h3",{style:{margin:"0 0 10px",fontSize:14,fontWeight:800,color:"#0f172a"},children:e}),a]})}function R({children:e}){return n.jsx("div",{style:p.vide,children:e})}const p={hero:{border:"1px solid #e2e8f0",borderLeft:"6px solid #0f172a",borderRadius:10,padding:"14px 16px",marginBottom:14},tabs:{display:"flex",gap:8,marginBottom:18,borderBottom:"1px solid #e2e8f0",paddingBottom:10,flexWrap:"wrap"},tab:{padding:"9px 14px",border:"1px solid #d4d4d8",background:"#fafafa",color:"#52525b",borderRadius:8,cursor:"pointer",fontWeight:600,fontSize:13.5},tabActive:{padding:"9px 14px",border:"1px solid #0f172a",background:"#0f172a",color:"#fff",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:13.5},langOn:{padding:"6px 12px",border:"1px solid #0f172a",color:"#fff",borderRadius:999,cursor:"pointer",fontWeight:800,fontSize:12},langOff:{padding:"6px 12px",border:"1px solid #cbd5e1",background:"#fff",color:"#475569",borderRadius:999,cursor:"pointer",fontWeight:700,fontSize:12},card:{background:"#fff",border:"1px solid #e2e8f0",borderRadius:9,padding:"12px 14px"},ul:{margin:0,paddingLeft:18,fontSize:13.5,lineHeight:1.6,color:"#334155"},p:{margin:"0 0 6px",fontSize:13.5,lineHeight:1.55,color:"#334155"},note:{fontSize:12.5,color:"#475569",lineHeight:1.6,background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:8,padding:"10px 14px",marginBottom:14},vide:{fontSize:12.5,color:"#64748b",background:"#f8fafc",border:"1px dashed #cbd5e1",borderRadius:8,padding:"14px 16px"},colorGrid:{display:"grid",gridTemplateColumns:"repeat(auto-fill, minmax(140px, 1fr))",gap:10,marginBottom:16},colorCard:{textAlign:"left",background:"#fff",border:"1px solid #e2e8f0",borderRadius:10,padding:10,cursor:"pointer"},assetRow:{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap",background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:8,padding:"10px 12px"},phrase:{display:"flex",alignItems:"center",gap:12,width:"100%",textAlign:"left",background:"#fff",border:"1px solid #e2e8f0",borderRadius:8,padding:"10px 12px",cursor:"pointer",fontSize:13.5,lineHeight:1.45},code:{display:"block",marginTop:8,padding:"8px 10px",background:"#0f172a",color:"#e2e8f0",borderRadius:6,fontSize:11.5,overflow:"auto"},btnPrimary:{padding:"8px 14px",border:"1px solid #0f172a",background:"#0f172a",color:"#fff",borderRadius:8,cursor:"pointer",fontWeight:800,fontSize:13},btnGhost:{padding:"8px 14px",border:"1px solid #cbd5e1",background:"#fff",color:"#0f172a",borderRadius:8,cursor:"pointer",fontWeight:800,fontSize:13},previewFrame:{overflow:"hidden",borderRadius:10,border:"1px solid #e2e8f0",boxShadow:"0 4px 18px rgba(15,23,42,.08)",flex:"none"}};export{rn as default};
