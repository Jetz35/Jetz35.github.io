"use client";

import {useEffect, useRef, useState} from "react";
import {QRCodeSVG} from "qrcode.react";
import "./groups.css";

type Player = {id:number, name:string, team:number};
type Board = {groups:number, capacity:number, players:Player[]};
type Seat = {name:string, team:number, moves:number};
type Session = {room:string, token:string, action:"host"|"player"};

async function request<T>(data:object) {
  const response = await fetch("/api/room", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify(data), signal:AbortSignal.timeout(12000)
  });
  if (response.status >= 500) throw Error("Server unavailable.");
  return response.json() as Promise<T | {error:string}>;
}

export default function Groups() {
  const [session,setSession] = useState<Session>();
  const [setup,setSetup] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [board,setBoard] = useState<Board>();
  const [seat,setSeat] = useState<Seat>();
  const [notice,setNotice] = useState("");
  const [selected,select] = useState<Player>();
  const edit = useRef<HTMLDialogElement>(null);
  const qr = useRef<HTMLDialogElement>(null);
  const version = useRef(0);

  useEffect(()=>{
    document.title = "Random Group Generator · Jetz35";
    const query = new URLSearchParams(location.search);
    const action = query.has("join") ? "player" : "host";
    const room = query.get("join") || query.get("host");
    if (!room) { setSetup(true); return; }
    try {
      const key = action+":"+room;
      let token = localStorage.getItem(key);
      if (!token && action==="player") {
        token = crypto.randomUUID();
        localStorage.setItem(key,token);
      }
      if (token) setSession({room,token,action});
      else setError("Open the host link in the browser that created this room.");
    } catch {setError("Allow site storage, then reload to join.");}
  },[]);

  useEffect(()=>{
    if (!session) return;
    let stopped = false;
    let timer:number;
    async function poll() {
      const current = version.current;
      try {
        const data = await request<Seat | Board>(session!);
        if (stopped) return;
        if (current===version.current) {
          if ("error" in data) {setError(data.error); return;}
          setError("");
          if ("players" in data) setBoard(data);
          else {
            const key = "moves:"+session!.room;
            const old = localStorage.getItem(key);
            setSeat(data);
            if (!data.team) return;
            if (old!==null && Number(old)<data.moves) {
              setNotice("The host moved you to Group "+data.team+".");
              navigator.vibrate?.(180);
            }
            localStorage.setItem(key,String(data.moves));
          }
        }
      } catch { if (!stopped) setError("Connection lost. Reconnecting…"); }
      if (!stopped) timer=window.setTimeout(poll,2200);
    }
    poll();
    return ()=>{ stopped=true; clearTimeout(timer); };
  },[session]);

  async function create(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      localStorage.setItem("room-check","1");
      localStorage.removeItem("room-check");
      const data = await request<Session>({action:"create",capacity:Number(form.get("people")),groups:Number(form.get("groups"))});
      if ("error" in data) setError(data.error);
      else {
        localStorage.setItem("host:"+data.room,data.token);
        location.assign("?host="+data.room);
      }
    } catch { setError("Couldn’t start the room. Check your connection and site storage."); }
    finally { setBusy(false); }
  }

  async function change(player:Player, team:number) {
    if (busy || team===player.team) return;
    if (!team && !confirm("Remove "+player.name+"? They won’t be able to rejoin from this browser.")) return;
    edit.current?.close();
    version.current++;
    setBusy(true);
    try {
      const data = await request<Board>({...session,action:"change",id:player.id,team});
      if ("error" in data) setError(data.error);
      else {
        setBoard(data);
        setNotice(team ? player.name+" moved to Group "+team+"." : player.name+" removed.");
      }
    } catch { setError("Couldn’t confirm the change. Check the updated table."); }
    finally {version.current++; setBusy(false);}
  }

  function hold(e:React.PointerEvent<HTMLButtonElement>, player:Player) {
    if (e.button!==0 || !e.isPrimary) return;
    const cell=e.currentTarget;
    cell.setPointerCapture(e.pointerId);
    let active=false;
    const timer=setTimeout(()=>{
      active=true;
      cell.classList.add("held");
    },250);
    function reset() {
      clearTimeout(timer);
      cell.classList.remove("held");
      cell.style.transform="";
      cell.onpointermove=cell.onpointerup=cell.onpointercancel=cell.onlostpointercapture=null;
    }
    cell.onpointermove=event=>{
      if (!active) return;
      cell.style.transform="translate("+(event.clientX-e.clientX)+"px,"+(event.clientY-e.clientY)+"px)";
    };
    cell.onpointerup=event=>{
      const target=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>("[data-team]");
      reset();
      if (active) {
        const suppress=(click:MouseEvent)=>click.stopPropagation();
        cell.addEventListener("click",suppress,{once:true});
        setTimeout(()=>cell.removeEventListener("click",suppress),400);
        if (target) change(player,Number(target.dataset.team));
      }
    };
    cell.onpointercancel=cell.onlostpointercapture=reset;
  }

  const join = session ? location.origin+"/groups?join="+session.room : "";
  const columns = Array.from({length:board?.groups || 0},(_,i)=> board!.players.filter(p=>p.team===i+1));
  const rows = Math.max(3,...columns.map(c=>c.length));
  return <main className="room">
    <nav><a href="/" className="brand"><img src="/cat.svg" width="36" alt=""/>Jetz35</a>
      {!setup && session?.action!=="player" && <a href="/groups">New room</a>}
    </nav>
    {error && <p role="alert" className="alert">{error}</p>}
    {setup && <article className="panel">
      <img src="/dice.webp" alt=""/>
      <form onSubmit={create}>
        <h1>Random Group Generator</h1>
        <p>Players scan one QR code to get a random name and a group. Rooms last 24 hours.</p>
        <div className="fields">
          <label>Total people<input name="people" type="number" min="1" max="500" defaultValue="24" required/></label>
          <label>Groups<input name="groups" type="number" min="1" max="50" defaultValue="4" required/></label>
        </div>
        <button className="button" disabled={busy}>{busy?"Creating room…":"Create room & QR code"}</button>
      </form>
    </article>}
    {!setup && !error && !seat && !board && <p role="status">Opening room…</p>}
    {seat && <article className="panel seat">
      <img src="/dice.webp" alt=""/>
      <section>
        <h1>{seat.name}</h1>
        {seat.team ? <>
          <p>You are in <strong>Group {seat.team}</strong></p>
          {notice && <div role="alert" className="alert">{notice}</div>}
          <small>Keep this page open for group changes.</small>
        </> : <p role="alert">The host removed you from this room.</p>}
      </section>
    </article>}
    {board && <>
      <div className="overview">
        <button className="qr" aria-label="Enlarge QR code" onClick={()=>qr.current?.showModal()}>
          <QRCodeSVG value={join} size={164} marginSize={4}/>
        </button>
        <div>
          <h1>{board.players.length} of {board.capacity} joined</h1>
          <p>{board.groups} groups · Scan to join or share the link</p>
          <div className="share"><button className="button" onClick={async()=>{
            try {await navigator.clipboard.writeText(join); setNotice("Player link copied.");}
            catch {prompt("Copy this player link",join);}
          }}>Copy player link</button>
          <a href={join} target="_blank" rel="noopener">Join as player</a></div>
        </div>
      </div>
      <div className="guide"><p>Hold and drag a player to another column, or tap a name to move or remove them.</p>
        <span role="status">{notice}</span>
      </div>
      <div className="sheet" tabIndex={0} aria-label="Group assignments">
        <table style={{minWidth:board.groups*190}}><thead><tr>{columns.map((col,i)=>
          <th key={i} scope="col" data-team={i+1}>Group {i+1} <small>{col.length}</small></th>
        )}</tr></thead>
        <tbody>{Array.from({length:rows},(_,r)=><tr key={r}>
          {columns.map((col,i)=>{
            const p=col[r];
            return <td key={i} data-team={i+1}>{p && <button key={p.id}
              disabled={busy} onContextMenu={e=>e.preventDefault()} onPointerDown={e=>hold(e,p)}
              onClick={()=>{select(p);edit.current?.showModal();}}>{p.name}</button>}</td>;
          })}
        </tr>)}</tbody></table>
      </div>
      <dialog ref={qr}>
        <h2>Scan to join</h2>
        <QRCodeSVG value={join} size={480} marginSize={4}/>
        <form method="dialog"><button className="button">Close</button></form>
      </dialog>
      <dialog ref={edit}>
        <h2>{selected?.name}</h2>
        {selected && <form key={selected.id} onSubmit={e=>{
          e.preventDefault();
          change(selected,Number(new FormData(e.currentTarget).get("team")));
          edit.current?.close();
        }}>
          <label>Move to<select name="team" defaultValue={selected.team}>{columns.map((c,i)=>
            <option key={i} value={i+1}>Group {i+1} ({c.length})</option>)}</select></label>
          <div className="actions"><button className="button">Move</button>
          <button type="button" onClick={()=>edit.current?.close()}>Cancel</button>
          <button type="button" className="remove" onClick={()=>change(selected,0)}>Remove</button></div>
        </form>}
      </dialog>
    </>}
  </main>;
}
