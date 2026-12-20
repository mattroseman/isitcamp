import React from 'react';

import { ESSAY_URL } from '../../question_note_mapping';

import './AboutIntro.scss';

export default function AboutIntro(props) {
  return (
    <React.Fragment>
      <div id="about-intro-container">
        <h2 id="about-intro-title">What is this site?</h2>
        <p id="about-intro-text">
          Answer some questions, and rank a movie on how campy it is.<br />
          <br />
          Susan Sontag wrote an essay in 1964 called "<a href={ESSAY_URL} target="_blank" rel="noopener noreferrer"><i>Notes on Camp</i></a>."
          In it, she enumerates all these qualities that make art campy; this site then rephrases
          her 'notes' as 20 questions about a movie, then calculates a campiness score.
        </p>

        <button id="about-intro-button" onClick={props.onShowAbout}>
          More
        </button>
      </div>
    </React.Fragment>
  );
}
