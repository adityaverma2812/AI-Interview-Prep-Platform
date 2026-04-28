import React,{useState,useRef} from 'react'

import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useNavigate } from 'react-router'

const Home = () => {

    const {loading, generateReport,reports} = useInterview()
    const [jobDescription, setJobDescription] = useState("")
    const [selfDecription, setSelfDescription] = useState("")
    const resumeInputRef = useRef()

    const navigate = useNavigate()


    const handleGenerateReport = async () => {
        const resumeFile = resumeInputRef.current.files[0]
        const data = await generateReport({ jobDescription, selfDescription, resumeFile})
        navigate(`/interview/${data._id}`)
    }

    if(loading){
        return (
            <main className='loading-screen'>
                <h1>Loading your interview plan...</h1>
            </main>

        )
    }


    return(
        <main className='home'>
            <div className="home-container">
                
                {/* Header Section */}
                <section className="header-section">
                    <h1 className="header-title">
                        Create Your Custom <span className="highlight">Interview Plan</span>
                    </h1>
                    <p className="header-subtitle">
                        Let our AI analyze the job requirements and your unique profile to build a winning strategy.
                    </p>
                </section>

                {/* Form Section */}
                <section className="form-section">
                    <div className="form-wrapper">
                        
                        {/* Left Column - Job Description */}
                        <div className="form-column left-column">
                            <div className="section-header">
                                <span className="section-badge">●</span>
                                <h2>Target Job Description</h2>
                                <span className="required-badge">Required</span>
                            </div>
                            <textarea 
                            onChange={(e)=>{setJobDescription(e.target.value)}}
                                className="job-description-textarea"
                                name="jobDescription" 
                                id="jobDescription" 
                                placeholder="Paste the full job description here...&#10;e.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'"
                            ></textarea>
                            <div className="char-counter">0 / 5000 chars</div>
                        </div>

                        {/* Right Column - Profile */}
                        <div className="form-column right-column">
                            
                            {/* Your Profile Header */}
                            <div className="section-header">
                                <span className="section-badge">●</span>
                                <h2>Your Profile</h2>
                            </div>

                            // Recent Reports Lists
                            {reports.length > 0 && (
                                <section className='recent-reports'>
                                    <h2> My Recent Interview-card </h2>
                                    <ul className='reports-list'>
                                        {reports.map(report => (
                                            <li key={report._id}  className='report-item' onClick={() => navigate(`/interview/${report._id}`)}>
                                                <h3>{report.title || 'Untitled Position'}</h3>
                                                <p clasName='report-meta'>
                                                  Generated on {new Date(report.createdAt).toLocaleDateString()}  
                                                </p>
                                                 <p className={`match-score ${report.matchScore >= 80 ? 'score--high' : report.matchScore >= 60 ? 'score--mid' : 'score--low'}`}>Match Score: {report.matchScore}%</p>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {/* Resume Upload Section */}
                            <div className="upload-section">
                                <div className="upload-label">
                                    Upload Resume <span className="required-badge">Most Required</span>
                                </div>
                                <label className="file-upload-box" htmlFor="resume">
                                    <div className="upload-icon">☁</div>
                                    <p className="upload-text">Click to upload or drag & drop</p>
                                    <p className="upload-subtext">PDF or DOCX (Max 5MB)</p>
                                </label>
                                <input ref={resumeInputRef}
                                    hidden 
                                    type="file" 
                                    name="resume" 
                                    id="resume" 
                                    accept=".pdf,.docx"
                                />
                            </div>

                            {/* OR Divider */}
                            <div className="or-divider">OR</div>

                            {/* Self Description Section */}
                            <div className="input-group">
                                <label htmlFor="selfDescription" className="input-label">
                                    Quick Self-Description
                                </label>
                                <textarea 
                                onChange={(e)=>{setSelfDescription(e.target.value)}}
                                    className="self-description-textarea"
                                    name="selfDescription" 
                                    id="selfDescription" 
                                    placeholder="Briefly describe your experience, key skills, and years of experience (If you don't have a resume handy)..."
                                ></textarea>
                            </div>

                            {/* Note */}
                            <div className="info-note">
                                <span className="note-icon">●</span>
                                <span className="note-text">
                                    Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.
                                </span>
                            </div>

                        </div>

                    </div>

                    {/* Submit Button */}
                    <div className="button-section">
                        <button onClick={handleGenerateReport}className="generate-button">
                            <span className="button-icon">+</span>
                            Generate My Interview Strategy
                        </button>
                        <p className="button-subtitle">AI-Powered Strategy Generation • Approx 30s</p>
                    </div>

                </section>

            </div>
        </main>
    )
}

export default Home