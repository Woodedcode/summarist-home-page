import landing from "../assets/landing.png";

function Landing({ onOpenAuth}) {
  return (
    <>
      <section id="landing">
        <div className="container">
          <div className="row">
            <div className="landing__wrapper">
              <div className="landing__content">
                <h1 className="landing__content__title">
                  Gain more knowledge
                  <br className="remove--tablet" />
                  in less time
                </h1>
                <div className="landing__content__subtitle">
                  Great summaries for busy people,
                  <br className="remove--tablet" />
                  individuals who barely have time to read,
                  <br className="remove--tablet" />
                  and even people who don't like to read.
                </div>
                <button className="btn home__cta--btn" onClick={onOpenAuth}>Login</button>
              </div>
              <figure className="landing__image--mask">
                <img src={landing} alt="Summarist landing illustration" />
              </figure>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Landing;
