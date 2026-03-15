import { useState } from "react";

const C = { bg:"#0C0800",shell:"#130E00",surface:"#1A1400",card:"#1F1900",border:"#302500",accent:"#FFB800",accentDim:"#FFB80012",text:"#F0E8D0",muted:"#5A4A20",soft:"#9A8A60" };

const DEALS = [
  { id:"DL-0091", company:"Petronas Digital", contact:"Hafiz Rahman", value:180000, stage:"Proposal", prob:70, owner:"Ahmad", days:14 },
  { id:"DL-0090", company:"Maybank GLC", contact:"Sharifah Aini", value:95000, stage:"Negotiation", prob:85, owner:"Siti", days:8 },
  { id:"DL-0089", company:"Tenaga Nasional", contact:"Razif Mokhtar", value:240000, stage:"Discovery", prob:30, owner:"Ahmad", days:22 },
  { id:"DL-0088", company:"CIMB Group", contact:"Jennifer Lim", value:68000, stage:"Closed Won", prob:100, owner:"Nurul", days:45 },
  { id:"DL-0087", company:"Axiata Digital", contact:"Amir Hassan", value:120000, stage:"Proposal", prob:60, owner:"Siti", days:18 },
  { id:"DL-0086", company:"Sime Darby", contact:"Tan Wei Lin", value:52000, stage:"Closed Lost", prob:0, owner:"Ahmad", days:30 },
];

const CLIENTS = [
  { name:"Petronas Digital", revenue:520000, health:92, risk:"low", last:"2 days ago" },
  { name:"Maybank GLC", revenue:420000, health:88, risk:"low", last:"1 week ago" },
  { name:"Tenaga Nasional", revenue:180000, health:61, risk:"high", last:"3 weeks ago" },
  { name:"CIMB Group", revenue:340000, health:95, risk:"low", last:"yesterday" },
  { name:"Axiata Digital", revenue:210000, health:74, risk:"med", last:"4 days ago" },
];

const TABS = ["Overview","Pipeline","Clients","AI Scoring","AI Copilot"];

function AIChat() {
  const [msgs, setMsgs] = useState([{role:"assistant",text:"Revenue OS AI ready. Ask about deals, pipeline health, churn risk, or follow-up recommendations."}]);
  const [input, setInput] = useState(""); const [loading, setLoading] = useState(false);
  const ctx = `Revenue OS — Edison Ventures | Pipeline: RM 890K | Won Mar: RM 112K | Win rate: 62% | Mar 2026\nTop deals: Petronas Digital RM180K (70% prob), Maybank RM95K (85%), Tenaga RM240K (30%)\nChurn risk: Tenaga Nasional (health 61%, 3 weeks no contact), Axiata (health 74%, med risk)\nTop performers: Siti (85% win rate), Ahmad (3 open deals), Nurul (100% on closed)\nPipeline by stage: Discovery RM240K, Proposal RM300K, Negotiation RM95K, Won RM112K`;
  const send = async () => {
    if (!input.trim()||loading) return;
    const msg = input.trim(); setInput(""); setMsgs(m=>[...m,{role:"user",text:msg}]); setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:600,system:`You are Revenue OS AI Copilot for a Malaysian B2B company. Be concise and actionable. Focus on deal strategy and revenue growth. Context:\n${ctx}`,messages:[...msgs.filter((_,i)=>i>0).map(m=>({role:m.role,content:m.text})),{role:"user",content:msg}]})});
      const d = await res.json();
      setMsgs(m=>[...m,{role:"assistant",text:d.content?.filter(b=>b.type==="text").map(b=>b.text).join("")||"Error"}]);
    } catch(e){ setMsgs(m=>[...m,{role:"assistant",text:`Error: ${e.message}`}]); }
    setLoading(false);
  };
  return (
    <div style={{display:"flex",flexDirection:"column",height:480}}>
      <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:10,paddingBottom:12}}>
        {msgs.map((m,i)=>(<div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}><div style={{maxWidth:"80%",padding:"10px 14px",fontSize:13,lineHeight:1.65,background:m.role==="user"?C.accentDim:C.card,border:`1px solid ${m.role==="user"?C.accent+"40":C.border}`,color:m.role==="user"?C.accent:C.text,borderRadius:6,whiteSpace:"pre-wrap"}}>{m.text}</div></div>))}
        {loading&&<div style={{display:"flex"}}><div style={{padding:"10px 14px",background:C.card,border:`1px solid ${C.border}`,color:C.muted,fontSize:13,borderRadius:6}}>···</div></div>}
      </div>
      <div style={{display:"flex",borderTop:`1px solid ${C.border}`,paddingTop:12}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask about pipeline, deals, clients..." style={{flex:1,background:C.card,border:`1px solid ${C.border}`,borderRight:"none",padding:"10px 14px",color:C.text,fontFamily:"inherit",fontSize:13,outline:"none",borderRadius:"5px 0 0 5px"}}/>
        <button onClick={send} disabled={loading} style={{background:C.accent,color:"#000",border:"none",padding:"10px 16px",fontFamily:"inherit",fontSize:12,cursor:"pointer",fontWeight:600,borderRadius:"0 5px 5px 0",opacity:loading?0.5:1}}>↑</button>
      </div>
    </div>
  );
}

function AIScoring() {
  const [scoring, setScoring] = useState(false); const [scores, setScores] = useState(null);
  const run = async () => {
    setScoring(true); setScores(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:900,system:"You are a B2B deal scoring AI. Score each deal and provide specific action recommendations. Respond ONLY with valid JSON: {\"scores\": [{\"id\":\"...\",\"score\":0-100,\"grade\":\"A/B/C/D\",\"action\":\"...\",\"risk\":\"...\"}]}. No markdown, no explanation.",messages:[{role:"user",content:`Score these deals:\n${DEALS.map(d=>`${d.id}: ${d.company}, RM${d.value}, Stage: ${d.stage}, Prob: ${d.prob}%, Days in stage: ${d.days}`).join("\n")}\n\nFor each deal provide: score (0-100), grade (A/B/C/D), recommended action (1 sentence), primary risk factor.`}]})});
      const d = await res.json();
      const text = d.content?.filter(b=>b.type==="text").map(b=>b.text).join("")||"{}";
      try { setScores(JSON.parse(text.replace(/```json|```/g,"").trim()).scores); }
      catch { setScores(null); }
    } catch(e){ console.error(e); }
    setScoring(false);
  };
  return (
    <div>
      <button onClick={run} disabled={scoring} style={{background:C.accent,color:"#000",border:"none",padding:"11px 24px",fontFamily:"inherit",fontSize:11,letterSpacing:2,cursor:"pointer",borderRadius:5,fontWeight:600,textTransform:"uppercase",marginBottom:20,opacity:scoring?0.6:1}}>{scoring?"Scoring...":"▶ AI Score All Deals"}</button>
      {scores?(
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,overflow:"hidden"}}>
          <div style={{display:"grid",gridTemplateColumns:"110px 1fr 80px 60px 1fr",borderBottom:`1px solid ${C.border}`}}>
            {["Deal","Company","Score","Grade","Recommended Action"].map(h=>(<div key={h} style={{padding:"10px 14px",fontSize:9,letterSpacing:2,color:C.muted,textTransform:"uppercase"}}>{h}</div>))}
          </div>
          {scores.map((s,i)=>{const deal=DEALS.find(d=>d.id===s.id)||{}; const gc={A:"#00DBA8",B:C.accent,C:"#FFB800",D:"#FF4757"}; return (<div key={i} style={{display:"grid",gridTemplateColumns:"110px 1fr 80px 60px 1fr",borderBottom:i<scores.length-1?`1px solid ${C.border}`:"none",alignItems:"center"}}>
            <div style={{padding:"13px 14px",fontSize:11,color:C.muted}}>{s.id}</div>
            <div style={{padding:"13px 14px",fontSize:12,color:C.text}}>{deal.company}</div>
            <div style={{padding:"13px 14px"}}><div style={{height:5,background:C.border,borderRadius:3,marginBottom:3}}><div style={{height:"100%",width:`${s.score}%`,background:s.score>=70?C.accent:s.score>=50?"#FFB800":"#FF4757",borderRadius:3}}/></div><span style={{fontSize:11,color:C.soft}}>{s.score}</span></div>
            <div style={{padding:"13px 14px"}}><span style={{fontSize:12,fontWeight:600,color:gc[s.grade]||C.soft}}>{s.grade}</span></div>
            <div style={{padding:"13px 14px",fontSize:11,color:C.soft,lineHeight:1.5}}>{s.action}</div>
          </div>); })}
        </div>
      ):(
        <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:40,textAlign:"center"}}>
          <div style={{fontSize:28,marginBottom:12,color:C.accent}}>◆</div>
          <div style={{fontSize:14,color:C.soft,marginBottom:6}}>AI Deal Scoring Engine</div>
          <div style={{fontSize:12,color:C.muted}}>Score all active deals by win probability, engagement, and deal health</div>
        </div>
      )}
    </div>
  );
}

export default function RevenueOS() {
  const [tab, setTab] = useState("Overview");
  const stageColors = {Discovery:"#4F8EF7","Proposal":C.accent,"Negotiation":"#FF4757","Closed Won":"#00DBA8","Closed Lost":C.muted};

  return (
    <div style={{background:C.bg,minHeight:"100vh",color:C.text,fontFamily:"'DM Mono','JetBrains Mono',monospace"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@800&display=swap');*{box-sizing:border-box;margin:0;padding:0}input{outline:none}@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>

      <div style={{borderBottom:`1px solid ${C.border}`,padding:"18px 32px",display:"flex",alignItems:"center",background:C.shell}}>
        <div>
          <div style={{fontSize:9,letterSpacing:4,color:C.muted,textTransform:"uppercase",marginBottom:4}}>ErpOS · Module</div>
          <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:26,letterSpacing:-0.5}}><span style={{color:C.accent}}>Revenue</span><span style={{color:C.text}}> OS</span></div>
        </div>
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:20}}>
          <span style={{fontSize:11,color:C.muted}}>Edison Ventures Sdn Bhd</span>
          <span style={{width:7,height:7,borderRadius:"50%",background:C.accent,display:"inline-block",animation:"pulse 2s infinite"}}/>
          <span style={{fontSize:11,color:C.accent}}>Pipeline RM 890K</span>
        </div>
      </div>

      <div style={{display:"flex",borderBottom:`1px solid ${C.border}`,padding:"0 32px",background:C.shell}}>
        {TABS.map(t=>(<button key={t} onClick={()=>setTab(t)} style={{background:"none",border:"none",padding:"13px 18px",cursor:"pointer",fontSize:11,letterSpacing:1.5,textTransform:"uppercase",color:tab===t?C.accent:C.muted,borderBottom:`2px solid ${tab===t?C.accent:"transparent"}`,marginBottom:-1,transition:"all 0.2s",fontFamily:"inherit"}}>{t}</button>))}
      </div>

      <div style={{padding:"28px 32px",animation:"fadeIn 0.3s ease"}}>

        {tab==="Overview"&&(
          <div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:22}}>
              {[{l:"Pipeline Value",v:"RM 890K",d:"+28.4%",up:true},{l:"Won This Month",v:"RM 112K",d:"4 deals",up:true},{l:"Win Rate",v:"62%",d:"+5% vs last month",up:true},{l:"Churn Risk",v:"2 Clients",d:"Needs follow-up",up:false}].map((k,i)=>(
                <div key={i} style={{background:C.card,border:`1px solid ${C.border}`,borderTop:`2px solid ${C.accent}`,padding:"18px 20px",borderRadius:6}}>
                  <div style={{fontSize:9,letterSpacing:2.5,color:C.muted,textTransform:"uppercase",marginBottom:8}}>{k.l}</div>
                  <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:26,color:C.text,marginBottom:4}}>{k.v}</div>
                  <div style={{fontSize:11,color:k.up?"#00DBA8":"#FF4757"}}>{k.d}</div>
                </div>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:22}}>
                <div style={{fontSize:9,letterSpacing:3,color:C.muted,textTransform:"uppercase",marginBottom:16}}>Pipeline by Stage</div>
                {[{s:"Discovery",v:240000},{s:"Proposal",v:300000},{s:"Negotiation",v:95000},{s:"Closed Won",v:112000}].map((r,i)=>(
                  <div key={i} style={{marginBottom:12}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                      <span style={{fontSize:12,color:stageColors[r.s]||C.text}}>{r.s}</span>
                      <span style={{fontSize:12,color:C.soft}}>RM {(r.v/1000).toFixed(0)}K</span>
                    </div>
                    <div style={{height:4,background:C.border,borderRadius:2}}>
                      <div style={{height:"100%",width:`${(r.v/750000)*100}%`,background:stageColors[r.s]||C.accent,borderRadius:2,opacity:0.8}}/>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,padding:22}}>
                <div style={{fontSize:9,letterSpacing:3,color:C.muted,textTransform:"uppercase",marginBottom:16}}>AI Recommendations</div>
                {[{type:"action",msg:"Follow up Tenaga Nasional — 3 weeks silence, health score dropped to 61%"},
                  {type:"win",msg:"Maybank GLC deal at 85% probability — push to close this week"},
                  {type:"info",msg:"Petronas Digital in Proposal stage 14 days — schedule executive review"},
                  {type:"risk",msg:"Axiata Digital engagement dropped — schedule QBR this month"}
                ].map((a,i)=>(<div key={i} style={{padding:"10px 14px",background:C.surface,border:`1px solid ${C.border}`,borderLeft:`3px solid ${a.type==="win"?"#00DBA8":a.type==="risk"?"#FF4757":C.accent}`,fontSize:12,color:C.text,lineHeight:1.6,marginBottom:8,borderRadius:"0 4px 4px 0"}}>{a.msg}</div>))}
              </div>
            </div>
          </div>
        )}

        {tab==="Pipeline"&&(
          <div>
            <div style={{display:"flex",gap:10,marginBottom:18}}>
              {["Add Deal","Log Activity","Send Follow-up","Generate Report"].map((a,i)=>(<button key={a} style={{background:i===0?C.accent:"transparent",border:`1px solid ${i===0?C.accent:C.border}`,color:i===0?"#000":C.soft,padding:"10px 18px",fontFamily:"inherit",fontSize:11,letterSpacing:1,cursor:"pointer",borderRadius:5,fontWeight:i===0?600:400}}>{a}</button>))}
            </div>
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,overflow:"hidden"}}>
              <div style={{display:"grid",gridTemplateColumns:"100px 1fr 140px 110px 90px 80px 90px",borderBottom:`1px solid ${C.border}`}}>
                {["ID","Company","Contact","Value","Stage","Prob","Owner"].map(h=>(<div key={h} style={{padding:"10px 14px",fontSize:9,letterSpacing:2,color:C.muted,textTransform:"uppercase"}}>{h}</div>))}
              </div>
              {DEALS.map((d,i)=>(<div key={d.id} style={{display:"grid",gridTemplateColumns:"100px 1fr 140px 110px 90px 80px 90px",borderBottom:i<DEALS.length-1?`1px solid ${C.border}`:"none",alignItems:"center"}}>
                <div style={{padding:"13px 14px",fontSize:11,color:C.muted}}>{d.id}</div>
                <div style={{padding:"13px 14px",fontSize:12,color:C.text}}>{d.company}</div>
                <div style={{padding:"13px 14px",fontSize:11,color:C.soft}}>{d.contact}</div>
                <div style={{padding:"13px 14px",fontSize:13,color:C.accent}}>RM {(d.value/1000).toFixed(0)}K</div>
                <div style={{padding:"13px 14px"}}><span style={{fontSize:10,padding:"3px 7px",background:stageColors[d.stage]+"18",color:stageColors[d.stage],borderRadius:3}}>{d.stage}</span></div>
                <div style={{padding:"13px 14px",fontSize:12,color:d.prob>=70?"#00DBA8":d.prob>=40?C.accent:"#FF4757"}}>{d.prob}%</div>
                <div style={{padding:"13px 14px",fontSize:11,color:C.soft}}>{d.owner}</div>
              </div>))}
            </div>
          </div>
        )}

        {tab==="Clients"&&(
          <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:6,overflow:"hidden"}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 130px 120px 80px 120px",borderBottom:`1px solid ${C.border}`}}>
              {["Client","Revenue","Health","Risk","Last Contact"].map(h=>(<div key={h} style={{padding:"10px 16px",fontSize:9,letterSpacing:2,color:C.muted,textTransform:"uppercase"}}>{h}</div>))}
            </div>
            {CLIENTS.map((c,i)=>(<div key={c.name} style={{display:"grid",gridTemplateColumns:"1fr 130px 120px 80px 120px",borderBottom:i<CLIENTS.length-1?`1px solid ${C.border}`:"none",alignItems:"center"}}>
              <div style={{padding:"16px",fontSize:13,color:C.text}}>{c.name}</div>
              <div style={{padding:"16px",fontSize:12,color:C.accent}}>RM {(c.revenue/1000).toFixed(0)}K</div>
              <div style={{padding:"16px"}}>
                <div style={{height:4,background:C.border,borderRadius:2,marginBottom:4}}><div style={{height:"100%",width:`${c.health}%`,background:c.health>=80?"#00DBA8":c.health>=65?C.accent:"#FF4757",borderRadius:2}}/></div>
                <span style={{fontSize:11,color:C.soft}}>{c.health}%</span>
              </div>
              <div style={{padding:"16px"}}><span style={{fontSize:10,padding:"3px 7px",background:c.risk==="low"?"#00DBA818":c.risk==="med"?C.accentDim:"#FF475718",color:c.risk==="low"?"#00DBA8":c.risk==="med"?C.accent:"#FF4757",borderRadius:3}}>{c.risk}</span></div>
              <div style={{padding:"16px",fontSize:11,color:C.muted}}>{c.last}</div>
            </div>))}
          </div>
        )}

        {tab==="AI Scoring"&&<AIScoring/>}
        {tab==="AI Copilot"&&<AIChat/>}
      </div>

      <div style={{borderTop:`1px solid ${C.border}`,padding:"14px 32px",display:"flex",justifyContent:"space-between",background:C.shell}}>
        <div style={{fontSize:9,letterSpacing:2,color:C.muted}}>REVENUE OS · EDISONTKP · ERPOS SUITE</div>
        <div style={{fontSize:9,letterSpacing:2,color:C.muted}}>CRM · DEAL SCORING · PIPELINE · AUTO FOLLOW-UP</div>
      </div>
    </div>
  );
}
