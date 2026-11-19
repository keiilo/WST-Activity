import React, { useState } from 'react';
import { useProfile } from '../api/ProfileContext';
import Icon from './icons';
import './AboutMe.css';

// Shown until the user fills in their own details
const placeholders = {
  title: 'Add your title, e.g. Full-Stack Developer',
  location: 'Add your city',
  email: 'Add your email',
  bio: 'Write a short introduction about yourself, your studies, and the kind of projects you enjoy building.',
};

const toForm = (profile) => ({
  name: profile.name || '',
  title: profile.title || '',
  location: profile.location || '',
  email: profile.email || '',
  bio: profile.bio || '',
  skills: profile.skills || [],
});

export default function AboutMe() {
  const { profile, updateProfile } = useProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(() => toForm(profile));
  const [skillInput, setSkillInput] = useState('');
  const [status, setStatus] = useState({ text: '', isError: false });

  const startEditing = () => {
    setForm(toForm(profile));
    setSkillInput('');
    setStatus({ text: '', isError: false });
    setIsEditing(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addSkill = () => {
    const skill = skillInput.trim();
    if (!skill) return;
    const exists = form.skills.some((s) => s.toLowerCase() === skill.toLowerCase());
    if (!exists && form.skills.length < 15) {
      setForm({ ...form, skills: [...form.skills, skill.slice(0, 30)] });
    }
    setSkillInput('');
  };

  const handleSkillKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill();
    }
    if (e.key === 'Backspace' && !skillInput && form.skills.length) {
      setForm({ ...form, skills: form.skills.slice(0, -1) });
    }
  };

  const removeSkill = (skill) => setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Include a skill still sitting in the input box
    const pending = skillInput.trim();
    const skills = pending && !form.skills.includes(pending) ? [...form.skills, pending] : form.skills;
    const saved = updateProfile({ ...form, name: form.name.trim(), skills });
    setStatus(saved
      ? { text: 'Profile saved.', isError: false }
      : { text: 'Saved for now, but this browser is blocking storage, so it will reset on refresh.', isError: true });
    setIsEditing(false);
  };

  const skills = profile.skills || [];

  return (
    <div className="about">
      <div className="about-head">
        <div>
          <h1>About Me</h1>
          <p>Your profile, saved in this browser.</p>
        </div>
        {!isEditing && (
          <button className="btn btn-primary" onClick={startEditing}>
            <Icon name="edit" size={16} />Edit profile
          </button>
        )}
      </div>

      {status.text && <div className={'about-status ' + (status.isError ? 'is-error' : 'is-ok')}>{status.text}</div>}

      {isEditing ? (
        <form className="about-card about-form" onSubmit={handleSubmit}>
          <div className="field-row">
            <label className="field">
              <span>Full name</span>
              <input name="name" value={form.name} onChange={handleChange} required maxLength={255} />
            </label>
            <label className="field">
              <span>Title</span>
              <input name="title" value={form.title} onChange={handleChange} maxLength={100} placeholder="e.g. Full-Stack Developer" />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Location</span>
              <input name="location" value={form.location} onChange={handleChange} maxLength={100} placeholder="e.g. Calapan City, Philippines" />
            </label>
            <label className="field">
              <span>Email</span>
              <input type="email" name="email" value={form.email} onChange={handleChange} maxLength={255} placeholder="you@example.com" />
            </label>
          </div>

          <label className="field">
            <span>Bio <em>{form.bio.length}/1000</em></span>
            <textarea name="bio" rows={5} value={form.bio} onChange={handleChange} maxLength={1000} placeholder={placeholders.bio} />
          </label>

          <div className="field">
            <span>Skills <em>Press Enter to add</em></span>
            <div className="skill-input">
              {form.skills.map((skill) => (
                <span key={skill} className="chip">
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)} aria-label={'Remove ' + skill}>×</button>
                </span>
              ))}
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKey}
                onBlur={addSkill}
                placeholder={form.skills.length ? '' : 'e.g. Laravel'}
                maxLength={30}
              />
            </div>
          </div>

          <div className="about-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setIsEditing(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save changes</button>
          </div>
        </form>
      ) : (
        <div className="about-card">
          <div className="about-profile">
            <div className="about-avatar">{(profile.name || '?').charAt(0).toUpperCase()}</div>
            <div>
              <h2>{profile.name}</h2>
              <p className={'about-title' + (profile.title ? '' : ' is-empty')}>{profile.title || placeholders.title}</p>
              <p className="about-meta">
                <span className={profile.location ? '' : 'is-empty'}>{profile.location || placeholders.location}</span>
                <span>·</span>
                <span className={profile.email ? '' : 'is-empty'}>{profile.email || placeholders.email}</span>
              </p>
            </div>
          </div>

          <h3>Bio</h3>
          <p className={'about-bio' + (profile.bio ? '' : ' is-empty')}>{profile.bio || placeholders.bio}</p>

          <h3>Skills</h3>
          {skills.length ? (
            <div className="chip-row">
              {skills.map((skill) => <span key={skill} className="chip">{skill}</span>)}
            </div>
          ) : (
            <p className="about-bio is-empty">No skills added yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
