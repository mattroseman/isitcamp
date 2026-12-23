import React from 'react';

import { ESSAY_URL } from '../../question_note_mapping';

import './AboutIntro.scss';

export default function AboutIntro(props) {
  return (
    <React.Fragment>
      <div id="about-intro-container">
        <h2 id="about-intro-title">How it works</h2>
        <div id="about-intro-text">
          <p>Pick a movie, answer 20 questions, and find out how camp it is.</p>
          <p>
            The questions come from Susan Sontag's 1964 essay{' '}
            <a href={ESSAY_URL} target="_blank" rel="noopener noreferrer"><i>Notes on Camp</i></a>.
            The essay contains 58 notes on what makes something camp. Each question is built from
            one of her notes, and your answers add up to the movie's score.
          </p>
        </div>

        <button id="about-intro-button" onClick={props.onShowAbout}>
          More info
        </button>
      </div>
    </React.Fragment>
  );
}
