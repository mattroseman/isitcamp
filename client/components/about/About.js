import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faQuoteLeft, faQuoteRight } from '@fortawesome/free-solid-svg-icons';

import { QUESTIONS } from '../../questions';
import { QUESTION_NOTE_MAPPING, ESSAY_URL } from '../../question_note_mapping';

import './About.scss';

// each note used by a question, once, in the order the questions are asked; a note behind two questions (9) keeps both excerpts
const NOTES_IN_ORDER = QUESTION_NOTE_MAPPING.reduce((notes, excerpt) => {
  const existing = notes.find((n) => n.note === excerpt.note);
  if (existing) {
    existing.excerpts.push(excerpt);
  } else {
    notes.push({ note: excerpt.note, excerpts: [excerpt] });
  }
  return notes;
}, []);

// a card with a portrait, then a quote with flamingo pink quote marks and the attribution at the bottom right
function PortraitQuoteCard(props) {
  return (
    <div className="about-card portrait-quote-card">
      <figure className="portrait-photo">
        <img src={props.photo} alt={props.alt} title={props.credit} />
        <figcaption>{props.caption}</figcaption>
      </figure>

      <div className="quote-container">
        <FontAwesomeIcon className="quote-mark" icon={faQuoteLeft} />
        {props.children}
        <FontAwesomeIcon className="quote-mark quote-mark--closing" icon={faQuoteRight} />
        <div className="quote-footer">
          {props.source && <p className="quote-source">{props.source}</p>}
          <p className="quote-attribution">- {props.attribution}</p>
        </div>
      </div>
    </div>
  );
}

export default function About(props) {
  return (
    <div id="about">
      <button id="about-back-button" onClick={props.onBack}>
        Back
      </button>

      <h1 id="about-title">About Camp</h1>

      {/* quote is from the essay's opening paragraph: "Indeed the essence of Camp is its love of the unnatural: of artifice and exaggeration." */}
      <div className="about-card">
        <h3 id="about-definition-title">What is camp?</h3>
        <p id="about-definition">
          Camp is a style that is theatrical, artificial, or over the top.
          The kind of thing that&apos;s &ldquo;so bad it&apos;s good.&rdquo;{' '}
          Sontag essentialized camp as, &ldquo;love of the unnatural: of artifice and exaggeration.&rdquo;
        </p>
      </div>

      {/* CC BY-SA 4.0 credit is in the img title and the JPEG metadata */}
      <PortraitQuoteCard
        photo="/img/susan_sontag_1979.jpg"
        alt="Susan Sontag at her desk, 1979"
        credit="Susan Sontag, 1979 | Photo by Lynn Gilbert, CC BY-SA 4.0"
        caption="Susan Sontag, 1979"
        attribution="Susan Sontag"
        source={<a href={ESSAY_URL} target="_blank" rel="noopener noreferrer"><i>Notes on Camp</i>, 1964</a>}
      >
        <p className="quote-text"><i>
          Many things in the world have not been named; and many things, even if they have been named, have never been described. One of these is the sensibility -- unmistakably modern, a variant of sophistication but hardly identical with it -- that goes by the cult name of &quot;Camp.&quot;
        </i></p>
        <p className="quote-ellipsis" aria-label="omitted">. . .</p>
        <p className="quote-text"><i>
          To snare a sensibility in words, especially one that is alive and powerful, one must be tentative and nimble. The form of jottings, rather than an essay (with its claim to a linear, consecutive argument), seemed more appropriate for getting down something of this particular fugitive sensibility. It&apos;s embarrassing to be solemn and treatise-like about Camp. One runs the risk of having, oneself, produced a very inferior piece of Camp.
        </i></p>
      </PortraitQuoteCard>

      <div className="about-card">
        <h3 id="about-questions-title">Sontag&apos;s Notes</h3>

        {NOTES_IN_ORDER.map((note) => (
          <div key={note.note} className="about-note">
            <h4 className="about-note-title">Note {note.note}</h4>
            {note.excerpts.map((excerpt) => (
              <div key={excerpt.question} className="about-question">
                <p className="about-quote about-note-quote">&ldquo;{excerpt.quote}&rdquo;</p>
                <p className="about-question-text">{QUESTIONS[excerpt.question]['question']}</p>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* CC BY-SA 2.0 credit is in the img title and the JPEG metadata; source: https://commons.wikimedia.org/wiki/File:John_Waters_1995.jpg */}
      <PortraitQuoteCard
        photo="/img/john_waters_1995.jpg"
        alt="John Waters in a herringbone jacket and black turtleneck, 1995"
        credit="John Waters, 1995 | Photo by John Mathew Smith & www.celebrity-photos.com, CC BY-SA 2.0"
        caption="John Waters, 1995"
        attribution="John Waters"
      >
        <p className="quote-text"><i>
          No one says the word &apos;camp&apos; anymore. Even 90-year-old queens don’t say that. Even if we’re sitting under a Tiffany lampshade. Maybe even at the last meeting of the Rita Hayworth fan club. People don’t know what it is. To me, camp was a secret word that gay people used and Susan Sontag exposed it in a great, great way. But then it was done. Once the secret was out, it was over. I mean, what is camp today? Is there a movie out now that’s so bad it’s great? Maybe not, because everybody is in on it. It’s not accidental.
        </i></p>
      </PortraitQuoteCard>
    </div>
  );
}
