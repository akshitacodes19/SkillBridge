import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  Code,
  Lightbulb,
  Music,
  Palette,
  Repeat,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import './Home.css';

const steps = [
  {
    number: '01',
    icon: <Users aria-hidden="true" />,
    title: 'Build your profile',
    description: 'Share the skills you can teach and the ones you are excited to learn.'
  },
  {
    number: '02',
    icon: <Sparkles aria-hidden="true" />,
    title: 'Find your match',
    description: 'Explore a community of peers with complementary skills and interests.'
  },
  {
    number: '03',
    icon: <Repeat aria-hidden="true" />,
    title: 'Learn by exchanging',
    description: 'Connect, arrange a swap, and grow together through shared practice.'
  }
];

const benefits = [
  {
    icon: <BookOpen aria-hidden="true" />,
    title: 'Learning goes both ways',
    description: 'Every student has something to teach and something new to discover.'
  },
  {
    icon: <ShieldCheck aria-hidden="true" />,
    title: 'A community built on trust',
    description: 'Profiles, swap requests, and peer feedback help make every connection clearer.'
  },
  {
    icon: <Lightbulb aria-hidden="true" />,
    title: 'Practice beyond the syllabus',
    description: 'Turn your interests into hands-on learning with people around you.'
  }
];

const popularSkills = [
  { name: 'JavaScript', icon: <Code aria-hidden="true" /> },
  { name: 'Design', icon: <Palette aria-hidden="true" /> },
  { name: 'Music', icon: <Music aria-hidden="true" /> },
  { name: 'Photography', icon: <Camera aria-hidden="true" /> },
  { name: 'Languages', icon: <BookOpen aria-hidden="true" /> }
];

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <div className="home-eyebrow">
            <Sparkles aria-hidden="true" />
            <span>Skills grow faster together</span>
          </div>
          <h1>
            Learn from your peers.
            <span> Grow beyond the classroom.</span>
          </h1>
          <p className="home-hero-description">
            SkillBridge brings students together to teach what they know, learn what they love,
            and build practical skills through meaningful exchanges.
          </p>
          <div className="home-hero-actions">
            <Link to={isAuthenticated ? '/browse' : '/register'} className="home-button home-button-primary">
              {isAuthenticated ? 'Explore skills' : 'Get started'}
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link to="/browse" className="home-button home-button-secondary">
              Browse the community
            </Link>
          </div>
          <div className="home-hero-note">
            <span className="home-note-icon"><Check aria-hidden="true" /></span>
            <p><strong>Peer-powered learning</strong><span>Share knowledge, not just notes.</span></p>
          </div>
        </div>

        <div className="home-hero-art">
          <div className="home-art-glow" aria-hidden="true" />
          <div className="home-art-frame">
            <div className="home-art-topline">
              <span className="home-art-mark"><Sparkles aria-hidden="true" /></span>
              <span>Make learning a two-way street</span>
            </div>
            <img
              src="/hero-illustration.png"
              alt="Students sharing ideas and learning new skills together"
              className="home-hero-image"
            />
            <div className="home-art-caption">
              <span className="home-art-caption-dot" aria-hidden="true" />
              <span>Find a skill. Find your people.</span>
            </div>
          </div>
          <div className="home-float-card home-float-card-top">
            <span className="home-float-icon home-float-icon-lilac"><BookOpen aria-hidden="true" /></span>
            <span><strong>Learn something new</strong><small>One exchange at a time</small></span>
          </div>
          <div className="home-float-card home-float-card-bottom">
            <span className="home-float-icon home-float-icon-peach"><Repeat aria-hidden="true" /></span>
            <span><strong>Teach what you know</strong><small>Your skills have value</small></span>
          </div>
        </div>
      </section>

      <section className="home-value-strip" aria-label="SkillBridge highlights">
        <div className="home-value-item">
          <span className="home-value-icon"><Users aria-hidden="true" /></span>
          <span><strong>Student-led</strong><small>Learn with your peers</small></span>
        </div>
        <div className="home-value-divider" aria-hidden="true" />
        <div className="home-value-item">
          <span className="home-value-icon"><Repeat aria-hidden="true" /></span>
          <span><strong>Skill exchange</strong><small>Give knowledge, gain skills</small></span>
        </div>
        <div className="home-value-divider" aria-hidden="true" />
        <div className="home-value-item">
          <span className="home-value-icon"><Sparkles aria-hidden="true" /></span>
          <span><strong>Built for growth</strong><small>Make every skill count</small></span>
        </div>
      </section>

      <section className="home-section home-how" id="how-it-works">
        <div className="home-section-heading">
          <span className="home-section-kicker">A simple way to start</span>
          <h2>How SkillBridge works</h2>
          <p>Turn curiosity into a connection, and a connection into a new capability.</p>
        </div>
        <div className="home-steps-grid">
          {steps.map((step) => (
            <article className="home-step-card" key={step.number}>
              <div className="home-step-card-top">
                <span className="home-step-icon">{step.icon}</span>
                <span className="home-step-number">{step.number}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section home-benefits">
        <div className="home-benefits-intro">
          <span className="home-section-kicker">Why SkillBridge</span>
          <h2>Make your campus a place to learn from everyone.</h2>
          <p>
            The best lessons often happen when students share what they are already passionate
            about. SkillBridge makes it easier to find that next conversation.
          </p>
          <Link to="/browse" className="home-text-link">
            Meet the community <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="home-benefit-list">
          {benefits.map((benefit) => (
            <article className="home-benefit-card" key={benefit.title}>
              <span className="home-benefit-icon">{benefit.icon}</span>
              <div>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section home-skills">
        <div className="home-skills-heading">
          <div>
            <span className="home-section-kicker">Start with what inspires you</span>
            <h2>There is always something to learn.</h2>
            <p>Explore interests across technology, creativity, and everything in between.</p>
          </div>
          <Link to="/browse" className="home-outline-link">
            Explore all skills <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="home-skill-list">
          {popularSkills.map((skill) => (
            <Link to="/browse" className="home-skill-chip" key={skill.name}>
              <span>{skill.icon}</span>
              {skill.name}
              <ArrowRight aria-hidden="true" className="home-skill-arrow" />
            </Link>
          ))}
        </div>
      </section>

      <section className="home-cta">
        <div className="home-cta-decoration" aria-hidden="true"><Sparkles /><Sparkles /></div>
        <span className="home-cta-kicker">Your next skill starts here</span>
        <h2>Ready to learn something new?</h2>
        <p>Join the exchange. Your next great learning connection could be right around the corner.</p>
        <Link to={isAuthenticated ? '/browse' : '/register'} className="home-button home-button-cta">
          {isAuthenticated ? 'Browse skills' : 'Create your profile'}
          <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
};

export default Home;
