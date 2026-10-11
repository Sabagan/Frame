import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ArrowLeft } from 'lucide-react'

const faqs = [
  {
    question: 'What is Frame?',
    answer:
      'Frame is a place to discover movies and TV shows, explore details about titles, and find something new to watch.',
  },
  {
    question: 'Is Frame free to use?',
    answer:
      'Yes, browsing movies and TV shows on Frame is free. Creating an account lets you access the account features available on the platform.',
  },
  {
    question: 'How do I find a movie or TV show?',
    answer:
      'Use the search bar to look for a specific title. You can also browse popular movies and TV shows and select a title to see more information.',
  },
  {
    question: 'Where does the movie and TV information come from?',
    answer:
      'Frame uses The Movie Database (TMDB) to provide movie and TV show information, including posters, ratings, cast details, and descriptions.',
  },
  {
    question: 'Do I need an account to browse?',
    answer:
      'You can explore Frame and discover titles. You can create an account or log in using the options on the home page to access account features.',
  },
  {
    question: 'How do I create an account?',
    answer:
      'Select the sign-up option on the home page, enter your email address, and create a password that meets the requirements shown on the form.',
  },
  {
    question: 'Why can’t I find a particular title?',
    answer:
      'Some titles may not appear in the available results. Try searching for the full title or check the spelling. Availability of information depends on the TMDB catalogue.',
  },
  {
    question: 'Is Frame affiliated with TMDB?',
    answer:
      'No. Frame is not endorsed or certified by TMDB. Movie and TV data is provided by The Movie Database (TMDB).',
  },
]

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <main className="faq-page">
      <div className="faq-container">
        <Link to="/" className="faq-back">
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <header className="faq-header">
          <span className="faq-eyebrow">NEED A HAND?</span>
          <h1>Frequently asked questions</h1>
          <p>
            Everything you need to know about Frame and finding your next
            favourite.
          </p>
        </header>

        <section className="faq-list" aria-label="Frequently asked questions">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index

            return (
              <article className="faq-item" key={faq.question}>
                <button
                  className="faq-question"
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={19}
                    className={isOpen ? 'faq-chevron faq-chevron-open' : 'faq-chevron'}
                  />
                </button>

                {isOpen && <div className="faq-answer">{faq.answer}</div>}
              </article>
            )
          })}
        </section>

        <div className="faq-contact">
          <h2>Still have questions?</h2>
          <p>Head back to Frame and keep exploring.</p>
          <Link to="/" className="faq-home-button">
            Explore Frame
          </Link>
        </div>
      </div>
    </main>
  )
}