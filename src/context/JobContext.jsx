import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../services/db';
import { useAuth } from './AuthContext';
import { useNotifications } from '../components/common/NotificationProvider';

const JobContext = createContext();

export const useJobs = () => {
  const context = useContext(JobContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobProvider');
  }
  return context;
};

export const JobProvider = ({ children }) => {
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('muthwii_saved_jobs') || '[]'); }
    catch { return []; }
  });
  const { user } = useAuth();
  const { addPersistentNotification, showNotification } = useNotifications();

  useEffect(() => {
    const data = db.jobs.getAll();
    const initialSeed = [
      {
        title: "Senior AI Engineer (Silicon Savannah)",
        company: "Muthwii Core Technologies",
        location: "Nairobi / Remote",
        salary: "Ksh 350k - 500k",
        type: "Full-Time",
        category: "Tech",
        description: "We are building the future of African digital media. Join us in scaling Muthwii Hub to millions.",
        requirements: "7+ years experience in Node.js, Python, and AI integration. Proven track record in high-scale systems.",
        status: "ACTIVE",
        sponsored: true,
        applicants: 12,
        posted: new Date().toISOString()
      },
      {
        title: "Marketing Lead – East Africa",
        company: "FinTech Africa Ltd",
        location: "Nairobi, Kenya",
        salary: "Ksh 150k - 240k",
        type: "Full-Time",
        category: "Marketing",
        description: "Drive brand growth across East Africa with data-driven campaigns and team leadership.",
        requirements: "5+ years marketing experience, strong digital analytics background.",
        status: "ACTIVE",
        sponsored: false,
        applicants: 5,
        posted: new Date(Date.now() - 86400000).toISOString()
      },
      {
        title: "Financial Analyst",
        company: "Kenya Investment Corp",
        location: "Remote",
        salary: "Ksh 120k - 180k",
        type: "Remote",
        category: "Finance",
        description: "Provide financial modelling and investment analysis for a growing portfolio.",
        requirements: "CPA/CFA qualified. 3+ years in financial services.",
        status: "ACTIVE",
        sponsored: false,
        applicants: 8,
        posted: new Date(Date.now() - 2 * 86400000).toISOString()
      },
    ];

    let updated = false;
    initialSeed.forEach(item => {
      const existing = data.find(j => j.title === item.title);
      if (!existing) {
        db.jobs.create(item);
        updated = true;
      }
    });

    if (updated) {
      setJobs(db.jobs.getAll());
    } else {
      setJobs(data);
    }
  }, []);

  const refreshJobs = () => {
    setJobs(db.jobs.getAll());
  };

  // ─── Saved Jobs ───
  const toggleSaveJob = (jobId) => {
    const isSaved = savedJobs.includes(jobId);
    const updated = isSaved
      ? savedJobs.filter(id => id !== jobId)
      : [...savedJobs, jobId];
    setSavedJobs(updated);
    localStorage.setItem('muthwii_saved_jobs', JSON.stringify(updated));
    showNotification(isSaved ? 'Job removed from saved.' : '🔖 Job saved!', isSaved ? 'info' : 'success');
  };

  const isJobSaved = (jobId) => savedJobs.includes(jobId);

  const postJob = (jobData) => {
    const amount = jobData.featured ? 5000 : 2500;
    const newJob = db.jobs.create({
      ...jobData,
      user_id: user?.id || 'guest',
      posted: new Date().toISOString(),
      status: 'PENDING',
      sponsored: jobData.featured || false,
      applicants: 0,
    });

    db.payments.create({
      user_id: user?.id || 'guest',
      amount: amount,
      method: 'M-PESA',
      status: 'PENDING',
      reference: `JOB-${newJob.id.slice(0, 8)}`,
      type: 'Job Posting',
      target_id: newJob.id
    });

    addPersistentNotification({
      title: 'Job Posting Pending',
      message: `${jobData.featured ? 'Featured' : 'Standard'} listing for ${jobData.title} is awaiting payment.`,
      type: 'job'
    });

    refreshJobs();
    return newJob;
  };

  const applyForJob = (jobId, applicationData) => {
    const application = db.applications.create({
      job_id: jobId,
      user_id: user?.id || 'guest',
      ...applicationData,
      status: 'SUBMITTED',
      date: new Date().toISOString()
    });

    // Increment applicant count in local state
    setJobs(prev => prev.map(j =>
      j.id === jobId ? { ...j, applicants: (j.applicants || 0) + 1 } : j
    ));

    const job = db.jobs.getById(jobId);
    addPersistentNotification({
      title: 'Application Sent',
      message: `Your application for ${job?.title || 'a job'} has been submitted.`,
      type: 'job'
    });

    return application;
  };

  const getApplicationsForJob = (jobId) => {
    return db.applications.query(app => app.job_id === jobId);
  };

  const getUserApplications = (userId) => {
    return db.applications.query(app => app.user_id === userId);
  };

  return (
    <JobContext.Provider value={{
      jobs,
      savedJobs,
      isJobSaved,
      toggleSaveJob,
      postJob,
      applyForJob,
      getApplicationsForJob,
      getUserApplications,
      refreshJobs
    }}>
      {children}
    </JobContext.Provider>
  );
};
