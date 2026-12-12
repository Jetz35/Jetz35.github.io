export default function Home() {
  return <>
  <header id="top">
    <nav className="wrap" aria-label="Main">
      <a className="brand" href="#top"><img src="cat.svg" width="40" height="34" alt=""/>Jetz35</a>
      <a href="#projects">Projects</a>
      <a href="#about">About</a>
      <a className="github" href="https://github.com/Jetz35" aria-label="GitHub profile">
        <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.6 11.6 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.31c0 .32.22.7.83.58A12 12 0 0 0 12 .3Z"/></svg>
        <span>GitHub</span>
      </a>
    </nav>
    <div className="wrap intro">
      <h1>Hi, I’m Jetz35 <span aria-hidden="true">👋</span></h1>
      <p>I like building small tools that make everyday tasks a little easier.</p>
      <a className="button" href="#projects">View projects</a>
    </div>
  </header>
  <main className="wrap">
    <section id="projects">
      <h2>
        <svg width="34" height="30" viewBox="0 0 17 15" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="#222e48" d="M0 1h7v1h1v1h8v3h1v5h-1v3H0z"/>
          <path fill="#ffa52e" d="M1 2h5v1h1v2h8v2H2v4H1z"/>
          <path fill="#ffcf54" d="M3 7h13v3h-1v3H2v-3h1z"/>
          <path fill="#fff3a6" d="M3 7h13v1H3z"/>
        </svg>
        Projects
      </h2>
      <div className="cards">
        <article>
          <img src="dice.webp" alt="" width="1983" height="793"/>
          <div className="details">
            <h3>Random Group Generator</h3>
            <p>Share a QR code to split a crowd into balanced groups. Move players as people join.</p>
            <a className="button" href="/groups">Host a room</a>
          </div>
        </article>
        <article>
          <img src="bible.webp" alt="" width="1983" height="793"/>
          <div className="details">
            <h3>Auto Bible Verse Generator</h3>
            <p>Speak or type a reference, then display the verse in Chinese and English.</p>
            <div className="reader"><a className="button" href="/bible/index.html">Open reader</a> <small>In development</small></div>
          </div>
        </article>
      </div>
    </section>
    <section id="about">
      <h2><img src="cat.svg" width="34" height="29" alt=""/>About me</h2>
      <p>I’m Jetz35. I learn by building things I’d use myself. Right now, I’m exploring how to bring up a Bible passage while someone’s speaking, without stopping to type.</p>
      <a href="https://github.com/Jetz35">@Jetz35 on GitHub</a>
    </section>
  </main>
  <footer className="wrap"><span>© Jetz35</span><a href="#top">Back to top</a></footer>
</>;
}
