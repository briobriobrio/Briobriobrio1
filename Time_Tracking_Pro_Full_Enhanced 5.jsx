// TimeTracker Pro - v2.1.0 - Unified Resource View (By Team / By Project)
import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, Download, Upload, Edit2, X, BarChart3, Calendar, DollarSign, ChevronLeft, ChevronRight, Briefcase, Database, Zap } from 'lucide-react';

export default function TimeTrackerPro() {
  const loadData = (key, def) => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : def;
    } catch { return def; }
  };

  const [currentUser, setCurrentUser] = useState(() => {
    let stored = loadData('tt_user', { id: 1, name: 'Admin', email: 'admin@co.com', role: 'admin' });
    
    // Fix decimal ID in stored currentUser
    if (stored && stored.id && !Number.isInteger(stored.id)) {
      console.log('🔧 Fixing decimal currentUser ID:', stored.id, '→', Math.floor(stored.id));
      stored = { ...stored, id: Math.floor(stored.id) };
    }
    
    const allUsers = loadData('tt_users', [
      { id: 1, name: 'Admin', email: 'admin@co.com', role: 'admin', jobRole: 'Director', jobLevel: 10, costRate: 3300, markup: 88, teamId: 2 },
      { id: 2, name: 'Jane Smith', email: 'jane@co.com', role: 'user', jobRole: 'Senior Architect', jobLevel: 8, costRate: 2900, markup: 71, teamId: 1 },
      { id: 3, name: 'Sam Wilson', email: 'sam@co.com', role: 'supervisor', jobRole: 'Project Architect', jobLevel: 6, costRate: 3100, markup: 80, teamId: 1 }
    ]);
    
    // Fix decimal IDs in allUsers too
    const fixedUsers = allUsers.map(u => ({
      ...u,
      id: Number.isInteger(u.id) ? u.id : Math.floor(u.id)
    }));
    
    // Find the user in users array to get complete data
    const completeUser = fixedUsers.find(u => u.id === stored.id);
    
    if (completeUser) {
      console.log('Loading currentUser with complete data:', completeUser.name);
      return completeUser;
    }
    
    console.log('Loading currentUser from storage (no match in users):', stored);
    return stored;
  });
  const [users, setUsers] = useState(() => {
    const loadedUsers = loadData('tt_users', [
      { id: 1, name: 'Admin', email: 'admin@co.com', role: 'admin', jobRole: 'Director', jobLevel: 10, costRate: 3300, markup: 88, teamId: 2, contractedHours: 176 },
      { id: 2, name: 'Jane Smith', email: 'jane@co.com', role: 'user', jobRole: 'Senior Architect', jobLevel: 8, costRate: 2900, markup: 71, teamId: 1, contractedHours: 176 },
      { id: 3, name: 'Sam Wilson', email: 'sam@co.com', role: 'supervisor', jobRole: 'Project Architect', jobLevel: 6, costRate: 3100, markup: 80, teamId: 1, contractedHours: 176 }
    ]);
    
    // MIGRATION: Fix decimal IDs to integers (from old CSV imports)
    let fixedUsers = loadedUsers.map(u => ({
      ...u,
      id: Number.isInteger(u.id) ? u.id : Math.floor(u.id)
    }));
    
    // MIGRATION: Add contractedHours field if missing (default 176)
    const needsContractedHours = fixedUsers.some(u => !u.contractedHours);
    if (needsContractedHours) {
      fixedUsers = fixedUsers.map(u => ({
        ...u,
        contractedHours: u.contractedHours || 176
      }));
      console.log('🔧 Migration: Added contractedHours field to', fixedUsers.filter(u => !loadedUsers.find(lu => lu.id === u.id)?.contractedHours).length, 'users');
    }
    
    const hasDecimalIds = loadedUsers.some(u => !Number.isInteger(u.id));
    if (hasDecimalIds || needsContractedHours) {
      // Save immediately to localStorage
      setTimeout(() => {
        localStorage.setItem('tt_users', JSON.stringify(fixedUsers));
      }, 0);
    }
    
    return fixedUsers;
  });
  const [teams, setTeams] = useState(() => loadData('tt_teams', [
    { id: 1, name: 'Design Team', color: '#3b82f6', supervisorIds: [3], memberIds: [2, 3] },
    { id: 2, name: 'Management', color: '#8b5cf6', supervisorIds: [1], memberIds: [1] }
  ]));
  const [rateHistory, setRateHistory] = useState(() => loadData('tt_rates', []));
  const [salaryMatrix, setSalaryMatrix] = useState(() => loadData('tt_salary_matrix', {
    // Default matrix with monthly salaries (₹)
    'Intern': Array(21).fill(null).map((_, i) => ({ salary: 15000 + (i * 2000), markup: 50 })),
    'Junior Architect': Array(21).fill(null).map((_, i) => ({ salary: 25000 + (i * 3000), markup: 60 })),
    'Medior Architect': Array(21).fill(null).map((_, i) => ({ salary: 40000 + (i * 4000), markup: 70 })),
    'Project Architect': Array(21).fill(null).map((_, i) => ({ salary: 60000 + (i * 5000), markup: 80 })),
    'Senior Architect': Array(21).fill(null).map((_, i) => ({ salary: 80000 + (i * 6000), markup: 85 })),
    'Associate': Array(21).fill(null).map((_, i) => ({ salary: 100000 + (i * 7000), markup: 90 })),
    'Partner': Array(21).fill(null).map((_, i) => ({ salary: 150000 + (i * 10000), markup: 95 })),
    'Director': Array(21).fill(null).map((_, i) => ({ salary: 200000 + (i * 12000), markup: 100 })),
    'Support': Array(21).fill(null).map((_, i) => ({ salary: 20000 + (i * 2500), markup: 0 }))
  }));
  const [clients, setClients] = useState(() => loadData('tt_clients', [
    { id: 1, name: 'Acme Corp', email: 'contact@acme.com' },
    { id: 2, name: 'TechStart Inc', email: 'hello@techstart.com' }
  ]));
  const [projects, setProjects] = useState(() => loadData('tt_projects', [
    { 
      id: 1, 
      name: 'Website', 
      clientId: 1, 
      color: '#3b82f6', 
      budget: 1250000,
      supervisors: [3], // Sam Wilson supervises this
      budgetAllocation: {},
      retainerConfig: {
        monthlyAmount: 0,
        startDate: null,
        totalMonths: 12,
        status: 'inactive'
      }
    },
    { 
      id: 2, 
      name: 'Mobile App', 
      clientId: 1, 
      color: '#10b981', 
      budget: 900000,
      supervisors: [3], // Sam Wilson supervises this too
      budgetAllocation: {},
      retainerConfig: {
        monthlyAmount: 0,
        startDate: null,
        totalMonths: 12,
        status: 'inactive'
      }
    },
    { 
      id: 3, 
      name: 'Office Building', 
      clientId: 2, 
      color: '#f59e0b', 
      budget: 2500000,
      supervisors: [], // No supervisor - admin only
      budgetAllocation: {},
      retainerConfig: {
        monthlyAmount: 0,
        startDate: null,
        totalMonths: 12,
        status: 'inactive'
      }
    }
  ]));
  const [tasks, setTasks] = useState(() => loadData('tt_tasks', [
    { id: 1, name: 'Advance' },
    { id: 2, name: 'CD AD' },
    { id: 3, name: 'CD ID' },
    { id: 4, name: 'SD AD' },
    { id: 5, name: 'SD ID' },
    { id: 6, name: 'DD AD' },
    { id: 7, name: 'DD ID' },
    { id: 8, name: 'AoC AD' },
    { id: 9, name: 'AoC ID' },
    { id: 10, name: 'TD AD' },
    { id: 11, name: 'TD ID' },
    { id: 12, name: 'GFC 1' },
    { id: 13, name: 'GFC 2' },
    { id: 14, name: 'GFC 3' },
    { id: 15, name: 'Completion' },
    { id: 16, name: 'CC' }
  ]));
  const [timeEntries, setTimeEntries] = useState(() => loadData('tt_entries', [
    // Entries for Website project (supervised by Sam)
    {
      id: 1,
      userId: 2, // Jane
      projectId: 1, // Website
      taskId: 2, // CD AD
      description: 'Initial concept designs',
      duration: 14400, // 4 hours
      date: '2025-12-20',
      billable: true,
      notes: 'Client meeting and sketches',
      approved: false
    },
    {
      id: 2,
      userId: 3, // Sam (supervisor)
      projectId: 1, // Website
      taskId: 4, // SD AD
      description: 'Schematic design review',
      duration: 10800, // 3 hours
      date: '2025-12-21',
      billable: true,
      notes: 'Team review session',
      approved: true
    },
    // Entries for Mobile App project (supervised by Sam)
    {
      id: 3,
      userId: 2, // Jane
      projectId: 2, // Mobile App
      taskId: 6, // DD AD
      description: 'UI design development',
      duration: 21600, // 6 hours
      date: '2025-12-22',
      billable: true,
      notes: 'Wireframes and mockups',
      approved: false
    },
    {
      id: 4,
      userId: 1, // Admin
      projectId: 2, // Mobile App
      taskId: 10, // TD AD
      description: 'Technical documentation',
      duration: 7200, // 2 hours
      date: '2025-12-23',
      billable: false,
      notes: 'Internal docs',
      approved: true
    },
    // Entries for Office Building project (NOT supervised by Sam - admin only)
    {
      id: 5,
      userId: 1, // Admin
      projectId: 3, // Office Building
      taskId: 2, // CD AD
      description: 'Office building concept',
      duration: 28800, // 8 hours
      date: '2025-12-24',
      billable: true,
      notes: 'Initial concepts',
      approved: true
    },
    {
      id: 6,
      userId: 2, // Jane
      projectId: 3, // Office Building
      taskId: 4, // SD AD
      description: 'Schematic layouts',
      duration: 18000, // 5 hours
      date: '2025-12-25',
      billable: true,
      notes: 'Floor plans',
      approved: false
    }
  ]));
  const [repeatingEntries, setRepeatingEntries] = useState(() => loadData('tt_repeat', []));
  const [timeOff, setTimeOff] = useState(() => loadData('tt_timeoff', [
    { id: 1, userId: 2, type: 'vacation', startDate: '2025-12-30', endDate: '2026-01-03', days: 5, status: 'pending' },
    { id: 2, userId: 3, type: 'sick', startDate: '2025-12-29', endDate: '2025-12-29', days: 1, status: 'pending' },
    { id: 3, userId: 2, type: 'personal', startDate: '2025-12-15', endDate: '2025-12-16', days: 2, status: 'approved' }
  ]));
  const [holidays, setHolidays] = useState(() => loadData('tt_holidays', [{ id: 1, name: 'Christmas', date: '2025-12-25' }]));
  const [allocations, setAllocations] = useState(() => loadData('tt_allocations', [
    // Sample allocations for current week
    { id: 1, userId: 2, projectId: 1, weekStart: '2025-12-30', allocatedHours: 24, notes: '' },
    { id: 2, userId: 3, projectId: 1, weekStart: '2025-12-30', allocatedHours: 32, notes: '' },
    { id: 3, userId: 2, projectId: 2, weekStart: '2025-12-30', allocatedHours: 16, notes: '' }
  ]));
  const [settings, setSettings] = useState(() => loadData('tt_settings', { 
    roundingInterval: 15,
    essentialProfitPercentage: 20, // Default 20% essential profit target
    manualSalaryMarkup: {} // Store manual markup per year: { 2024: 1.6, 2025: 1.65, ... }
  }));
  
  // Accounting System Data
  const [projectExpenses, setProjectExpenses] = useState(() => loadData('tt_project_expenses', []));
  const [officeOverheads, setOfficeOverheads] = useState(() => loadData('tt_office_overheads', []));
  const [salaryVarianceHistory, setSalaryVarianceHistory] = useState(() => loadData('tt_salary_variance', []));
  const [scenarios, setScenarios] = useState(() => loadData('tt_scenarios', []));
  const [activeScenario, setActiveScenario] = useState(null);
  const [timesheetTemplates, setTimesheetTemplates] = useState(() => loadData('tt_timesheet_templates', []));
  
  const [view, setView] = useState('tracker');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [selected, setSelected] = useState([]);
  const [editing, setEditing] = useState(null);
  const [isEditingMatrix, setIsEditingMatrix] = useState(false);
  const [tempSalaryMatrix, setTempSalaryMatrix] = useState(null);
  const [calDate, setCalDate] = useState(new Date());
  const [calView, setCalView] = useState('week');
  const [resourceView, setResourceView] = useState('team'); // 'team' or 'project'
  const [selectedResourceProject, setSelectedResourceProject] = useState(null);
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    // Get Monday of current week inline
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    return monday.toISOString().split('T')[0];
  });
  const [filters, setFilters] = useState({
    userId: (currentUser.role === 'admin' || currentUser.role === 'supervisor') ? 'all' : currentUser.id,
    projectId: 'all', clientId: 'all', billable: 'all', startDate: '', endDate: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage] = useState(50);
  const [selectedTimelineProject, setSelectedTimelineProject] = useState(null);
  const [lastCalendarSync, setLastCalendarSync] = useState(() => loadData('tt_last_sync', null));
  
  // Test data generation state
  const [testDataProgress, setTestDataProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);


  useEffect(() => { localStorage.setItem('tt_user', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('tt_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('tt_teams', JSON.stringify(teams)); }, [teams]);
  useEffect(() => { localStorage.setItem('tt_project_expenses', JSON.stringify(projectExpenses)); }, [projectExpenses]);
  useEffect(() => { localStorage.setItem('tt_office_overheads', JSON.stringify(officeOverheads)); }, [officeOverheads]);
  useEffect(() => { localStorage.setItem('tt_salary_variance', JSON.stringify(salaryVarianceHistory)); }, [salaryVarianceHistory]);
  useEffect(() => { localStorage.setItem('tt_scenarios', JSON.stringify(scenarios)); }, [scenarios]);
  
  // One-time migration: ensure all teams have supervisorIds and outlineColor
  useEffect(() => {
    const needsMigration = teams.some(t => !t.supervisorIds || !t.outlineColor);
    if (needsMigration) {
      const migratedTeams = teams.map(t => ({
        ...t,
        supervisorIds: t.supervisorIds || [],
        outlineColor: t.outlineColor || t.color || '#3b82f6'
      }));
      setTeams(migratedTeams);
      console.log('✅ Teams migrated to include supervisorIds and outlineColor');
    }
  }, []); // Run once on mount
  
  // One-time sync on mount: ensure currentUser has all fields from users array
  useEffect(() => {
    const userInArray = users.find(u => u.id === currentUser.id);
    if (userInArray) {
      // Check if currentUser is missing any fields
      const needsSync = 
        !currentUser.jobRole || 
        !currentUser.teamId === undefined || 
        !currentUser.costRate ||
        !currentUser.markup;
      
      if (needsSync) {
        console.log('Initial sync: updating currentUser with complete data from users array');
        setCurrentUser({...userInArray});
      }
    }
  }, []); // Only run once on mount
  
  useEffect(() => { localStorage.setItem('tt_rates', JSON.stringify(rateHistory)); }, [rateHistory]);
  useEffect(() => { localStorage.setItem('tt_salary_matrix', JSON.stringify(salaryMatrix)); }, [salaryMatrix]);
  useEffect(() => { localStorage.setItem('tt_clients', JSON.stringify(clients)); }, [clients]);
  useEffect(() => { localStorage.setItem('tt_projects', JSON.stringify(projects)); }, [projects]);
  useEffect(() => { localStorage.setItem('tt_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('tt_entries', JSON.stringify(timeEntries)); }, [timeEntries]);
  useEffect(() => { localStorage.setItem('tt_repeat', JSON.stringify(repeatingEntries)); }, [repeatingEntries]);
  useEffect(() => { localStorage.setItem('tt_timeoff', JSON.stringify(timeOff)); }, [timeOff]);
  useEffect(() => { localStorage.setItem('tt_holidays', JSON.stringify(holidays)); }, [holidays]);
  useEffect(() => { localStorage.setItem('tt_timesheet_templates', JSON.stringify(timesheetTemplates)); }, [timesheetTemplates]);

  useEffect(() => { localStorage.setItem('tt_settings', JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem('tt_allocations', JSON.stringify(allocations)); }, [allocations]);

  // Ensure all projects have required fields (migration for old projects)
  useEffect(() => {
    console.log('Running project migration check...');
    console.log('Current projects:', projects);
    
    let needsUpdate = false;
    const updatedProjects = projects.map(p => {
      const needsSupervisors = !p.supervisors;
      const needsTimeline = !p.stageTimeline;
      
      if (needsSupervisors || needsTimeline) {
        console.log(`Project "${p.name}" needs update:`, {
          needsSupervisors,
          needsTimeline,
          currentSupervisors: p.supervisors,
          currentTimeline: p.stageTimeline
        });
        needsUpdate = true;
        return {
          ...p,
          supervisors: p.supervisors || [],
          stageTimeline: p.stageTimeline || {}
        };
      }
      return p;
    });
    
    if (needsUpdate) {
      console.log('Updating projects with missing fields:', updatedProjects);
      setProjects(updatedProjects);
    } else {
      console.log('All projects have required fields');
    }
  }, []); // Run once on mount

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const newEntries = [];
    repeatingEntries.forEach(t => {
      if (t.endDate && t.endDate < today) return;
      const last = t.lastCreated || t.startDate;
      const days = Math.floor((new Date(today) - new Date(last)) / 86400000);
      let create = false;
      if (t.frequency === 'daily' && days >= 1) create = true;
      if (t.frequency === 'weekly' && days >= 7) create = true;
      if (t.frequency === 'monthly' && days >= 30) create = true;
      if (create) {
        newEntries.push({
          id: Date.now() + Math.floor(Math.random() * 1000), userId: t.userId, projectId: t.projectId, taskId: t.taskId,
          description: t.description, duration: t.duration, date: today, billable: t.billable,
          notes: (t.notes || '') + ' (Recurring)', approved: false
        });
        t.lastCreated = today;
      }
    });
    if (newEntries.length > 0) {
      setTimeEntries(prev => [...prev, ...newEntries]);
      setRepeatingEntries([...repeatingEntries]);
    }
  }, []);

  // Export calendar events to .ics format
  const exportToCalendar = () => {
    const events = [];
    
    // Helper to format date for .ics (YYYYMMDD)
    const formatICSDate = (dateStr) => {
      return dateStr.replace(/-/g, '');
    };
    
    // Helper to create UID
    const createUID = (type, projectId, stageKey) => {
      return `${type}-${projectId}-${stageKey}@architecturebrio.com`;
    };

    // Get all projects (admin sees all, supervisor sees supervised)
    const visibleProjects = currentUser.role === 'supervisor' ? getSupervisedProjects() : projects;
    
    const standardStages = [
      { key: 'advance', name: 'Advance' },
      { key: 'cd_ad', name: 'CD AD' },
      { key: 'cd_id', name: 'CD ID' },
      { key: 'sd_ad', name: 'SD AD' },
      { key: 'sd_id', name: 'SD ID' },
      { key: 'dd_ad', name: 'DD AD' },
      { key: 'dd_id', name: 'DD ID' },
      { key: 'aoc_ad', name: 'AoC AD' },
      { key: 'aoc_id', name: 'AoC ID' },
      { key: 'td_ad', name: 'TD AD' },
      { key: 'td_id', name: 'TD ID' },
      { key: 'gfc1', name: 'GFC 1' },
      { key: 'gfc2', name: 'GFC 2' },
      { key: 'gfc3', name: 'GFC 3' },
      { key: 'completion', name: 'Completion' },
      { key: 'cc', name: 'CC' }
    ];

    // Add project tracking dates
    visibleProjects.forEach(proj => {
      if (!proj.stageTimeline) return;
      
      const client = clients.find(c => c.id === proj.clientId);
      
      standardStages.forEach(stage => {
        const timeline = proj.stageTimeline[stage.key] || {};
        
        if (timeline.targetDate) {
          events.push({
            uid: createUID('target', proj.id, stage.key),
            summary: `${proj.name} - ${stage.name} - Target Date`,
            description: `Project: ${proj.name}\\nClient: ${client?.name || 'N/A'}\\nStage: ${stage.name}\\nType: Target Completion Date`,
            date: formatICSDate(timeline.targetDate),
            color: 'BLUE'
          });
        }
        
        if (timeline.actualDate) {
          events.push({
            uid: createUID('actual', proj.id, stage.key),
            summary: `${proj.name} - ${stage.name} - Completed`,
            description: `Project: ${proj.name}\\nClient: ${client?.name || 'N/A'}\\nStage: ${stage.name}\\nType: Actual Completion Date`,
            date: formatICSDate(timeline.actualDate),
            color: 'GREEN'
          });
        }
        
        if (timeline.clientApprovalDate) {
          events.push({
            uid: createUID('approval', proj.id, stage.key),
            summary: `${proj.name} - ${stage.name} - Client Approval`,
            description: `Project: ${proj.name}\\nClient: ${client?.name || 'N/A'}\\nStage: ${stage.name}\\nType: Client Approval Date`,
            date: formatICSDate(timeline.clientApprovalDate),
            color: 'PURPLE'
          });
        }
        
        if (timeline.invoiceDate) {
          events.push({
            uid: createUID('invoice', proj.id, stage.key),
            summary: `${proj.name} - ${stage.name} - Invoice Sent`,
            description: `Project: ${proj.name}\\nClient: ${client?.name || 'N/A'}\\nStage: ${stage.name}\\nType: Invoice Date`,
            date: formatICSDate(timeline.invoiceDate),
            color: 'ORANGE'
          });
        }
        
        if (timeline.paidDate) {
          events.push({
            uid: createUID('paid', proj.id, stage.key),
            summary: `${proj.name} - ${stage.name} - Payment Received`,
            description: `Project: ${proj.name}\\nClient: ${client?.name || 'N/A'}\\nStage: ${stage.name}\\nType: Payment Received Date`,
            date: formatICSDate(timeline.paidDate),
            color: 'GREEN'
          });
        }
      });
    });

    // Add holidays
    holidays.forEach(hol => {
      events.push({
        uid: `holiday-${hol.id}@architecturebrio.com`,
        summary: `🎉 ${hol.name}`,
        description: `Company Holiday: ${hol.name}`,
        date: formatICSDate(hol.date),
        color: 'RED'
      });
    });

    // Add approved time off
    timeOff.filter(to => to.status === 'approved').forEach(to => {
      const user = users.find(u => u.id === to.userId);
      const startDate = new Date(to.startDate);
      const endDate = new Date(to.endDate);
      
      // Create event for each day in the range
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        events.push({
          uid: `timeoff-${to.id}-${dateStr}@architecturebrio.com`,
          summary: `${user?.name || 'Staff'} - ${to.type}`,
          description: `Time Off\\nEmployee: ${user?.name}\\nType: ${to.type}\\nDuration: ${to.days} days`,
          date: formatICSDate(dateStr),
          color: 'YELLOW'
        });
      }
    });

    // Generate .ics file content
    const now = new Date();
    const timestamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    
    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Architecture BRIO//Time Tracker Pro//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Architecture BRIO - Project Tracking',
      'X-WR-TIMEZONE:Asia/Kolkata',
      'X-WR-CALDESC:Project tracking dates, holidays, and time off from Time Tracker Pro'
    ];

    events.forEach(event => {
      icsContent.push('BEGIN:VEVENT');
      icsContent.push(`UID:${event.uid}`);
      icsContent.push(`DTSTAMP:${timestamp}`);
      icsContent.push(`DTSTART;VALUE=DATE:${event.date}`);
      icsContent.push(`SUMMARY:${event.summary}`);
      icsContent.push(`DESCRIPTION:${event.description}`);
      icsContent.push('STATUS:CONFIRMED');
      icsContent.push('TRANSP:TRANSPARENT');
      icsContent.push('END:VEVENT');
    });

    icsContent.push('END:VCALENDAR');

    // Create and download file
    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ArchitectureBRIO-Calendar-${new Date().toISOString().split('T')[0]}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Update last sync time
    const syncTime = new Date().toISOString();
    setLastCalendarSync(syncTime);
    localStorage.setItem('tt_last_sync', JSON.stringify(syncTime));
    
    alert(`Calendar exported successfully!\n\n${events.length} events exported.\n\nTo import:\n1. Open Microsoft Outlook Calendar\n2. File → Open & Export → Import/Export\n3. Select "Import an iCalendar (.ics) file"\n4. Choose the downloaded file\n\nNote: For automatic sync, contact admin to set up Microsoft Graph API integration.`);
  };


  // Helper functions for supervisor permissions
  const isSupervisorOfProject = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.supervisors?.includes(currentUser.id) || false;
  };

  const getSupervisedProjects = () => {
    let projectList = [];
    if (currentUser.role === 'admin') {
      projectList = projects;
    } else if (currentUser.role === 'supervisor') {
      projectList = projects.filter(p => p.supervisors?.includes(currentUser.id));
    }
    return [...projectList].sort((a, b) => a.name.localeCompare(b.name));
  };

  const canManageProject = (projectId) => {
    return currentUser.role === 'admin' || isSupervisorOfProject(projectId);
  };

  const canViewFinancials = () => {
    return currentUser.role === 'admin' || currentUser.role === 'supervisor';
  };

  // Helper: Get projects sorted alphabetically
  const getSortedProjects = () => {
    return [...projects].sort((a, b) => a.name.localeCompare(b.name));
  };

  // BRIO Design System
  const brioColors = {
    roles: {
      'Director': '#5C4A1A', 'Partner': '#6E5A26', 'Associate': '#806A32',
      'Senior Architect': '#8A7040', 'Project Architect': '#B89968',
      'Medior Architect': '#C4AA7E', 'Junior Architect': '#D0B98E',
      'Intern': '#D4C4A0', 'Support': '#E8DCC0'
    },
    teams: ['#5B7A99', '#CC9966', '#6B9B7B', '#B36B6B', '#8B7BA3', '#9B8B7A', '#7A9B9B', '#9B7A8B', '#8B9B7A', '#9B7A7A'],
    status: { optimal: '#ffffff', warning: '#FFF8E1', critical: '#FFEBEE' }
  };

  const fmtTime = (s) => `${Math.floor(s/3600)}h ${Math.floor((s%3600)/60)}m`;
  
  // Round to nearest 100 and format with Indian thousand separators
  const fmtCurr = (a) => {
    const rounded = Math.round(a / 100) * 100;
    return `₹${rounded.toLocaleString('en-IN')}`;
  };
  
  // Format number with Indian thousand separators (for non-currency numbers)
  const fmtNum = (n) => {
    return Math.round(n).toLocaleString('en-IN');
  };
  
  const round = (m) => Math.round(m / settings.roundingInterval) * settings.roundingInterval;

  // ============================================================
  // SALARY REVISION FUNCTIONS
  // ============================================================
  
  // Get effective salary for a user at a specific year and month
  const getEffectiveSalary = (userId, year, month) => {
    const user = users.find(u => u.id === userId);
    if (!user) return 0;
    
    // If no salary history, use current salary
    if (!user.salaryHistory || user.salaryHistory.length === 0) {
      return user.costRate || 0;
    }
    
    // Find the most recent salary revision that's <= the target date
    const targetDate = `${year}-${String(month).padStart(2, '0')}`;
    const applicableRevisions = user.salaryHistory
      .filter(h => h.effectiveDate <= targetDate)
      .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate));
    
    if (applicableRevisions.length > 0) {
      return applicableRevisions[0].salary;
    }
    
    // If no applicable revisions, use current salary
    return user.costRate || 0;
  };
  
  // Calculate yearly salary cost with month-by-month breakdown
  const calculateYearlySalaryCost = (userId, year) => {
    const user = users.find(u => u.id === userId);
    if (!user) return {
      totalSalary: 0,
      totalBonuses: 0,
      totalCost: 0,
      monthlyBreakdown: [],
      bonusBreakdown: { q1: 0, q2: 0, q3: 0, q4: 0 }
    };
    
    let totalSalary = 0;
    const monthlyBreakdown = [];
    
    // Calculate for each month
    for (let month = 1; month <= 12; month++) {
      const salary = getEffectiveSalary(userId, year, month);
      totalSalary += salary;
      monthlyBreakdown.push({
        month,
        salary,
        effectiveDate: `${year}-${String(month).padStart(2, '0')}`
      });
    }
    
    // Get bonuses for the year
    const yearBonuses = user.bonuses?.[year] || { q1: 0, q2: 0, q3: 0, q4: 0 };
    const totalBonuses = (yearBonuses.q1 || 0) + (yearBonuses.q2 || 0) + (yearBonuses.q3 || 0) + (yearBonuses.q4 || 0);
    
    return {
      totalSalary,
      totalBonuses,
      totalCost: totalSalary + totalBonuses,
      monthlyBreakdown,
      bonusBreakdown: yearBonuses
    };
  };

  // ============================================================
  // DATA MANAGEMENT FUNCTIONS
  // ============================================================
  
  // Export all data as JSON
  const exportAllData = () => {
    try {
      const allData = {
        version: '2.1.0',
        exportDate: new Date().toISOString(),
        data: {
          currentUser,
          users,
          teams,
          rateHistory,
          salaryMatrix,
          clients,
          projects,
          tasks,
          timeEntries,
          repeatingEntries,
          timeOff,
          holidays,
          allocations,
          settings,
          projectExpenses,
          officeOverheads,
          salaryVarianceHistory,
          scenarios
        },
        stats: {
          totalUsers: users.length,
          totalTeams: teams.length,
          totalProjects: projects.length,
          totalClients: clients.length,
          totalTimeEntries: timeEntries.length,
          totalHours: (timeEntries.reduce((sum, e) => sum + e.duration, 0) / 3600).toFixed(2)
        }
      };

      const dataStr = JSON.stringify(allData, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      // iPad-compatible download
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `timetracker-backup-${new Date().toISOString().split('T')[0]}.json`;
      
      document.body.appendChild(a);
      
      // iPad requires a user gesture, so trigger click immediately
      setTimeout(() => {
        a.click();
        
        // Cleanup after download
        setTimeout(() => {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 250);
      }, 50);

      alert(`✅ Data exported successfully!\n\n📊 Stats:\n• ${allData.stats.totalUsers} users\n• ${allData.stats.totalTeams} teams\n• ${allData.stats.totalProjects} projects\n• ${allData.stats.totalTimeEntries} time entries\n• ${allData.stats.totalHours} total hours\n\n📥 Check your Downloads folder for the file.`);
    } catch (error) {
      console.error('Export error:', error);
      alert('❌ Export failed: ' + error.message);
    }
  };

  // Import all data from JSON
  const importAllData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        
        if (!imported.data) {
          alert('❌ Invalid file format. Please select a valid TimeTracker backup file.');
          return;
        }

        const stats = imported.stats || {};
        const confirmMsg = `Import this backup?\n\n` +
          `📅 Export Date: ${new Date(imported.exportDate).toLocaleDateString()}\n` +
          `👥 Users: ${stats.totalUsers || 0}\n` +
          `👥 Teams: ${stats.totalTeams || 0}\n` +
          `📁 Projects: ${stats.totalProjects || 0}\n` +
          `📊 Time Entries: ${stats.totalTimeEntries || 0}\n` +
          `⏰ Total Hours: ${stats.totalHours || 0}\n\n` +
          `⚠️ This will REPLACE all current data!`;

        if (!confirm(confirmMsg)) {
          event.target.value = '';
          return;
        }

        const data = imported.data;
        if (data.currentUser) setCurrentUser(data.currentUser);
        if (data.users) setUsers(data.users);
        if (data.teams) setTeams(data.teams);
        if (data.rateHistory) setRateHistory(data.rateHistory);
        if (data.salaryMatrix) setSalaryMatrix(data.salaryMatrix);
        if (data.clients) setClients(data.clients);
        if (data.projects) setProjects(data.projects);
        if (data.tasks) setTasks(data.tasks);
        if (data.timeEntries) setTimeEntries(data.timeEntries);
        if (data.repeatingEntries) setRepeatingEntries(data.repeatingEntries);
        if (data.timeOff) setTimeOff(data.timeOff);
        if (data.holidays) setHolidays(data.holidays);
        if (data.allocations) setAllocations(data.allocations);
        if (data.settings) setSettings(data.settings);
        if (data.projectExpenses) setProjectExpenses(data.projectExpenses);
        if (data.officeOverheads) setOfficeOverheads(data.officeOverheads);
        if (data.salaryVarianceHistory) setSalaryVarianceHistory(data.salaryVarianceHistory);
        if (data.scenarios) setScenarios(data.scenarios);

        alert(`✅ Data imported successfully!\n\n📊 Imported:\n• ${data.users?.length || 0} users\n• ${data.teams?.length || 0} teams\n• ${data.projects?.length || 0} projects\n• ${data.timeEntries?.length || 0} time entries\n\n🔄 Page will refresh...`);
        
        setTimeout(() => window.location.reload(), 1000);
      } catch (error) {
        console.error('Import error:', error);
        alert('❌ Import failed: ' + error.message + '\n\nPlease make sure you selected a valid TimeTracker backup file.');
      }
    };
    
    reader.readAsText(file);
  };

  // Generate test data for stress testing
  const generateTestData = async () => {
    if (!confirm('⚠️ Generate test data?\n\nThis will CREATE:\n• 50 employees\n• 50 projects\n• 20 clients\n• 14 tasks\n• ~365,000 time entries (10 years)\n\nCurrent data will be REPLACED!\n\nThis may take 30-60 seconds.')) {
      return;
    }

    setIsGenerating(true);
    setTestDataProgress(0);
    setModal('generating');

    try {
      const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
      const randomFloat = (min, max) => Math.random() * (max - min) + min;
      const randomItem = (arr) => arr[randomInt(0, arr.length - 1)];
      
      const colors = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];
      const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Chris', 'Lisa', 'Robert', 'Maria', 
                         'James', 'Jennifer', 'William', 'Linda', 'Richard', 'Patricia', 'Thomas', 'Nancy', 'Daniel', 'Karen',
                         'Matthew', 'Susan', 'Anthony', 'Betty', 'Mark', 'Margaret', 'Donald', 'Sandra', 'Steven', 'Ashley',
                         'Paul', 'Dorothy', 'Andrew', 'Kimberly', 'Joshua', 'Donna', 'Kenneth', 'Emily', 'Kevin', 'Michelle',
                         'Brian', 'Carol', 'George', 'Amanda', 'Edward', 'Melissa', 'Ronald', 'Deborah', 'Timothy', 'Stephanie'];
      const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
                        'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
                        'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
                        'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
                        'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'];
      const clientNames = ['Acme Corp', 'TechStart Inc', 'Global Solutions', 'Innovate Labs', 'Digital Dynamics',
                          'Future Systems', 'Prime Industries', 'Apex Ventures', 'NextGen Tech', 'Blue Ocean Co',
                          'Quantum Corp', 'Stellar Networks', 'Titan Enterprises', 'Phoenix Group', 'Summit Solutions',
                          'Velocity Systems', 'Zenith Partners', 'Horizon Tech', 'Pinnacle Corp', 'Cascade Industries'];
      const projectPrefixes = ['Website', 'Mobile App', 'Platform', 'Dashboard', 'Portal', 'System', 'Integration', 'API', 'Infrastructure', 'Migration'];
      const projectSuffixes = ['Redesign', 'Development', 'Upgrade', 'Optimization', 'Modernization', 'Implementation', 'Enhancement', 'Refactor', 'Maintenance', 'Support'];
      const taskNames = ['Design', 'Development', 'Testing', 'Code Review', 'Documentation', 'Planning', 'Research', 
                        'Bug Fixing', 'Deployment', 'Meeting', 'Training', 'Support', 'Analysis', 'Architecture'];
      const descriptions = [
        'Frontend implementation', 'Backend API work', 'Database optimization', 'UI/UX improvements',
        'Code review and feedback', 'Sprint planning meeting', 'Client presentation', 'Bug investigation',
        'Feature development', 'Performance optimization', 'Security audit', 'Integration work',
        'Testing and QA', 'Documentation updates', 'Team standup', 'Architecture design',
        'Refactoring legacy code', 'API endpoint development', 'Database migration', 'CI/CD setup'
      ];

      const holidayList = [
        { month: 1, day: 1 }, { month: 7, day: 4 }, { month: 12, day: 25 },
        { month: 11, day: 28 }, { month: 5, day: 27 }, { month: 9, day: 2 }
      ];

      const isHoliday = (date) => {
        const month = date.getMonth() + 1;
        const day = date.getDate();
        return holidayList.some(h => h.month === month && Math.abs(h.day - day) <= 2);
      };

      const isWorkingDay = (date) => {
        const dayOfWeek = date.getDay();
        return dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday(date);
      };

      // Generate Users (50)
      setTestDataProgress(5);
      const newUsers = [];
      for (let i = 0; i < 50; i++) {
        const costRate = randomFloat(30000, 80000);
        const markup = randomFloat(50, 100);
        newUsers.push({
          id: i + 1,
          name: `${randomItem(firstNames)} ${randomItem(lastNames)}`,
          email: `employee${i + 1}@company.com`,
          role: i === 0 ? 'admin' : (i < 5 ? 'supervisor' : 'user'),
          jobRole: 'Project Architect',
          jobLevel: randomInt(1, 10),
          costRate: parseFloat(costRate.toFixed(2)),
          markup: parseFloat(markup.toFixed(1)),
          teamId: randomInt(1, 3),
          contractedHours: 176
        });
      }
      setUsers(newUsers);
      await new Promise(resolve => setTimeout(resolve, 10));

      // Generate Clients (20)
      setTestDataProgress(10);
      const newClients = [];
      for (let i = 0; i < 20; i++) {
        newClients.push({
          id: i + 1,
          name: clientNames[i],
          email: `contact@${clientNames[i].toLowerCase().replace(/\s+/g, '')}.com`
        });
      }
      setClients(newClients);
      await new Promise(resolve => setTimeout(resolve, 10));

      // Generate Projects (50)
      setTestDataProgress(15);
      const newProjects = [];
      for (let i = 0; i < 50; i++) {
        newProjects.push({
          id: i + 1,
          name: `${randomItem(projectPrefixes)} ${randomItem(projectSuffixes)} ${i + 1}`,
          clientId: randomInt(1, 20),
          color: randomItem(colors),
          budget: randomFloat(1000000, 10000000),
          startDate: '2015-01-01',
          totalMonths: randomInt(6, 24),
          status: 'active'
        });
      }
      setProjects(newProjects);
      await new Promise(resolve => setTimeout(resolve, 10));

      // Generate Tasks (14)
      setTestDataProgress(20);
      const newTasks = [];
      taskNames.forEach((name, i) => {
        newTasks.push({ id: i + 1, name: name });
      });
      setTasks(newTasks);
      await new Promise(resolve => setTimeout(resolve, 10));

      // Generate Holidays
      setTestDataProgress(25);
      const newHolidays = [];
      const holidayNames = ['New Year', 'Independence Day', 'Christmas', 'Thanksgiving', 'Memorial Day', 'Labor Day'];
      for (let year = 2015; year <= 2024; year++) {
        holidayList.forEach((h, idx) => {
          newHolidays.push({
            id: (year - 2015) * 10 + idx + 1,
            name: holidayNames[idx],
            date: `${year}-${String(h.month).padStart(2, '0')}-${String(h.day).padStart(2, '0')}`
          });
        });
      }
      setHolidays(newHolidays);
      await new Promise(resolve => setTimeout(resolve, 10));

      // Generate Rate History
      setTestDataProgress(30);
      const newRateHistory = [];
      for (let userId = 1; userId <= 50; userId++) {
        const user = newUsers[userId - 1];
        let currentRate = user.costRate;
        let currentMarkup = user.markup;
        
        for (let year = 2015; year <= 2024; year++) {
          for (let month of [1, 7]) {
            if (Math.random() > 0.3) {
              currentRate *= randomFloat(1.02, 1.08);
              currentMarkup = randomFloat(50, 100);
              newRateHistory.push({
                id: newRateHistory.length + 1,
                userId: userId,
                costRate: parseFloat(currentRate.toFixed(2)),
                markup: parseFloat(currentMarkup.toFixed(1)),
                effectiveMonth: `${year}-${String(month).padStart(2, '0')}`
              });
            }
          }
        }
      }
      setRateHistory(newRateHistory);
      await new Promise(resolve => setTimeout(resolve, 10));

      // Generate Time Entries
      setTestDataProgress(35);
      const newTimeEntries = [];
      const startDate = new Date(2015, 0, 1);
      const endDate = new Date(2024, 11, 31);
      const totalDays = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24));
      
      let entryId = 1;
      let processedDays = 0;

      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        if (!isWorkingDay(d)) continue;
        
        const dateStr = d.toISOString().split('T')[0];
        
        for (let userId = 1; userId <= 50; userId++) {
          for (let entryNum = 0; entryNum < 2; entryNum++) {
            const hours = randomFloat(1, 6);
            const duration = Math.round(hours * 3600);
            const billable = Math.random() > 0.3;
            
            newTimeEntries.push({
              id: entryId++,
              userId: userId,
              projectId: randomInt(1, 50),
              taskId: randomInt(1, taskNames.length),
              description: randomItem(descriptions),
              duration: duration,
              date: dateStr,
              billable: billable,
              notes: '',
              approved: Math.random() > 0.2
            });
          }
        }
        
        processedDays++;
        if (processedDays % 50 === 0) {
          const progress = 35 + (processedDays / totalDays) * 60;
          setTestDataProgress(Math.round(progress));
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }

      setTestDataProgress(95);
      setTimeEntries(newTimeEntries);
      
      // Force save all data to localStorage immediately
      localStorage.setItem('tt_users', JSON.stringify(newUsers));
      localStorage.setItem('tt_clients', JSON.stringify(newClients));
      localStorage.setItem('tt_projects', JSON.stringify(newProjects));
      localStorage.setItem('tt_tasks', JSON.stringify(newTasks));
      localStorage.setItem('tt_entries', JSON.stringify(newTimeEntries));
      localStorage.setItem('tt_rates', JSON.stringify(newRateHistory));
      localStorage.setItem('tt_holidays', JSON.stringify(newHolidays));
      localStorage.setItem('tt_user', JSON.stringify(newUsers[0]));
      localStorage.setItem('tt_repeat', JSON.stringify([]));
      localStorage.setItem('tt_timeoff', JSON.stringify([]));
      
      // Create default teams for test data
      const defaultTeams = [
        { id: 1, name: 'Team A', color: '#3b82f6', supervisorIds: [1, 2], memberIds: [1, 2, 3, 4, 5] },
        { id: 2, name: 'Team B', color: '#10b981', supervisorIds: [6], memberIds: [6, 7, 8, 9, 10] },
        { id: 3, name: 'Team C', color: '#f59e0b', supervisorIds: [11], memberIds: [11, 12, 13, 14, 15] }
      ];
      localStorage.setItem('tt_teams', JSON.stringify(defaultTeams));
      
      await new Promise(resolve => setTimeout(resolve, 100));

      setTestDataProgress(100);
      setCurrentUser(newUsers[0]);
      
      alert(`🎉 Test data generated successfully!\n\n📊 Created:\n• ${newUsers.length} employees\n• ${newClients.length} clients\n• ${newProjects.length} projects\n• ${newTasks.length} tasks\n• ${newTimeEntries.length.toLocaleString()} time entries\n• ${newRateHistory.length} rate changes\n• ${newHolidays.length} holidays\n\n✅ Data saved to storage!\n🔄 Page will refresh in 2 seconds...`);
      
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('Test data generation error:', error);
      alert('❌ Test data generation failed: ' + error.message);
    } finally {
      setIsGenerating(false);
      setModal(null);
    }
  };

  // Clear all data
  const clearAllData = () => {
    if (!confirm('⚠️ DANGER: Clear ALL data?\n\nThis will DELETE:\n• All users\n• All teams\n• All projects\n• All clients\n• All time entries\n• All settings\n• Everything!\n\nThis action CANNOT be undone!')) {
      return;
    }

    const confirmation = prompt('Type DELETE in CAPITAL letters to confirm:');
    if (confirmation !== 'DELETE') {
      alert('❌ Cancelled. Data was not deleted.\n\n(You must type DELETE exactly as shown)');
      return;
    }

    try {
      // Clear ALL localStorage items that start with 'tt_'
      const keys = Object.keys(localStorage);
      let clearedCount = 0;
      
      keys.forEach(key => {
        if (key.startsWith('tt_')) {
          localStorage.removeItem(key);
          clearedCount++;
        }
      });
      
      // Also clear any other app-related items
      localStorage.clear();
      
      console.log(`✅ Cleared ${clearedCount} storage items`);
      
      alert(`✅ All data has been cleared!\n\n🗑️ Removed ${clearedCount} data items\n\n🔄 Page will reload with default data in 2 seconds...`);
      
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('Clear error:', error);
      alert('❌ Error clearing data: ' + error.message);
    }
  };


  // ============================================================
  // ACCOUNTING SYSTEM CALCULATIONS
  // ============================================================
  
  // Calculate Salary Markup Factor (yearly, applies to all employees)
  // Formula: (Total Fixed Salaries + Total Overheads + Essential Profit) / Total Fixed Salaries
  // This expresses how much revenue we need per euro of salary to cover overheads and achieve essential profit.
  // Note: This does NOT correct inefficiency or overtime — it's purely for revenue targeting.
  const calculateSalaryMarkupFactor = (year) => {
    // Total annual fixed salaries (12 months)
    const totalFixedSalaries = users.reduce((sum, user) => sum + (user.costRate * 12), 0);
    
    if (totalFixedSalaries === 0) return 1; // Avoid division by zero
    
    // Total annual overheads for the year
    const totalOverheads = officeOverheads
      .filter(o => o.year === year)
      .reduce((sum, o) => sum + (o.amount || 0), 0);
    
    // Calculate target revenue based on essential profit percentage
    const essentialProfitPercentage = settings.essentialProfitPercentage || 20;
    const targetRevenue = totalFixedSalaries + totalOverheads;
    const essentialProfit = targetRevenue * (essentialProfitPercentage / 100);
    
    // Salary Markup Factor
    const salaryMarkupFactor = (totalFixedSalaries + totalOverheads + essentialProfit) / totalFixedSalaries;
    
    return salaryMarkupFactor;
  };
  
  // Get the effective salary markup factor (manual override if set, otherwise calculated)
  const getEffectiveSalaryMarkup = (year) => {
    const manualMarkup = settings.manualSalaryMarkup?.[year];
    if (manualMarkup && manualMarkup > 0) {
      return manualMarkup; // Use manual override
    }
    return calculateSalaryMarkupFactor(year); // Fall back to calculated
  };
  
  // Get internal cost rate for a user (Monthly Salary × Salary Markup Factor)
  // This is for INTERNAL profitability tracking, NOT client billing
  const getInternalCostRate = (userId, year, month = null) => {
    const user = users.find(u => u.id === userId);
    if (!user) return {
      monthlySalary: 0,
      salaryMarkupFactor: 1,
      monthlyInternalCost: 0,
      hourlyInternalCost: 0,
      contractedHours: 176,
      quarterlyBonuses: { q1: 0, q2: 0, q3: 0, q4: 0 },
      totalAnnualBonus: 0,
      monthlyBonusEquivalent: 0,
      adjustedMonthlySalary: 0
    };
    
    const salaryMarkupFactor = getEffectiveSalaryMarkup(year); // Use effective (manual or calculated)
    
    // Use effective salary if month is provided and salary history exists
    let monthlySalary;
    if (month !== null && user.salaryHistory && user.salaryHistory.length > 0) {
      monthlySalary = getEffectiveSalary(userId, year, month);
    } else {
      monthlySalary = user.costRate; // Monthly salary
    }
    
    const contractedHours = user.contractedHours || 176; // Use user's contracted hours
    
    // Get bonuses for the year
    const bonuses = user.bonuses?.[year] || { q1: 0, q2: 0, q3: 0, q4: 0 };
    const totalAnnualBonus = (bonuses.q1 || 0) + (bonuses.q2 || 0) + (bonuses.q3 || 0) + (bonuses.q4 || 0);
    const monthlyBonusEquivalent = totalAnnualBonus / 12;
    
    // Adjusted monthly salary includes bonus equivalent
    const adjustedMonthlySalary = monthlySalary + monthlyBonusEquivalent;
    const monthlyInternalCost = adjustedMonthlySalary * salaryMarkupFactor;
    
    // Convert to hourly rate using user's contracted hours
    const hourlyInternalCost = monthlyInternalCost / contractedHours;
    
    return {
      monthlySalary,
      salaryMarkupFactor,
      monthlyInternalCost,
      hourlyInternalCost,
      contractedHours,
      quarterlyBonuses: bonuses,
      totalAnnualBonus,
      monthlyBonusEquivalent,
      adjustedMonthlySalary
    };
  };
  
  // Get client billing rate (stored separately, independent of internal costs)
  const getClientBillingRate = (userId) => {
    const user = users.find(u => u.id === userId);
    if (!user) return 0;
    
    // Client billing rate should be stored separately on user object
    // For now, return 0 if not set (to be added to user profile)
    return user.clientBillingRate || 0;
  };
  
  // 1. Calculate theoretical hourly cost
  const getTheoreticalHourlyCost = (userId, month) => {
    const user = users.find(u => u.id === userId);
    if (!user) return 0;
    
    // Use current costRate (monthly salary) and user's contracted hours
    const contractedHours = user.contractedHours || 176; // Default to 176 if not set
    return user.costRate / contractedHours;
  };

  // 2. Get recorded hours for a user in a month
  const getRecordedHoursForMonth = (userId, yearMonth) => {
    const entries = timeEntries.filter(e => {
      const entryMonth = e.date.substring(0, 7); // YYYY-MM
      return e.userId === userId && entryMonth === yearMonth;
    });
    return entries.reduce((sum, e) => sum + (e.duration / 3600), 0);
  };

  // 3. Calculate salary variance for a user in a month
  const calculateSalaryVariance = (userId, yearMonth) => {
    const user = users.find(u => u.id === userId);
    if (!user) return { variance: 0, recordedHours: 0, contractedHours: 176 };
    
    const contractedHours = user.contractedHours || 176; // Use user's contracted hours
    const recordedHours = getRecordedHoursForMonth(userId, yearMonth);
    const theoreticalHourlyCost = getTheoreticalHourlyCost(userId, yearMonth);
    
    const fixedMonthlySalaryCost = user.costRate;
    const recordedHoursCost = recordedHours * theoreticalHourlyCost;
    const variance = recordedHoursCost - fixedMonthlySalaryCost;
    
    return {
      userId,
      yearMonth,
      recordedHours,
      contractedHours,
      theoreticalHourlyCost,
      fixedMonthlySalaryCost,
      recordedHoursCost,
      variance,
      interpretation: variance > 0 ? 'unpaid_overtime' : variance < 0 ? 'under_utilisation' : 'on_target'
    };
  };

  // 4. Apply tolerance band (10%)
  const applyToleranceBand = (salaryVariance) => {
    const toleranceHours = salaryVariance.contractedHours * 0.10;
    const toleranceCost = toleranceHours * salaryVariance.theoreticalHourlyCost;
    const excessVariance = Math.max(0, salaryVariance.variance - toleranceCost);
    
    return {
      ...salaryVariance,
      toleranceHours,
      toleranceCost,
      excessVariance,
      withinTolerance: excessVariance === 0
    };
  };

  // 5. Check persistence (3 consecutive months)
  const checkPersistence = (userId, currentYearMonth) => {
    // Get last 3 months including current
    const date = new Date(currentYearMonth + '-01');
    const months = [];
    for (let i = 0; i < 3; i++) {
      const d = new Date(date);
      d.setMonth(d.getMonth() - i);
      months.unshift(d.toISOString().substring(0, 7));
    }
    
    // Calculate variance for each month
    const variances = months.map(month => {
      const sv = calculateSalaryVariance(userId, month);
      return applyToleranceBand(sv);
    });
    
    // Check if all 3 months have positive excess variance
    const allPositive = variances.every(v => v.excessVariance > 0);
    const confirmed = allPositive;
    
    return {
      userId,
      months: variances,
      confirmed,
      confirmedExcessVariance: confirmed ? variances[2].excessVariance : 0
    };
  };

  // 6. Calculate office-level confirmed excess salary variance
  const getOfficeConfirmedExcessSalaryVariance = (yearMonth) => {
    return users.reduce((sum, user) => {
      const persistence = checkPersistence(user.id, yearMonth);
      return sum + persistence.confirmedExcessVariance;
    }, 0);
  };

  // 7. Calculate project expenses
  const getProjectExpenses = (projectId) => {
    const expenses = projectExpenses.filter(e => e.projectId === projectId);
    return expenses.reduce((sum, e) => {
      if (e.status === 'planned') return sum; // Don't count planned
      return sum + (e.amount || 0);
    }, 0);
  };

  // 8. Calculate actual labour cost for project (using internal cost rate with salary markup)
  const getProjectActualLabourCost = (projectId) => {
    const entries = timeEntries.filter(e => e.projectId === projectId);
    return entries.reduce((sum, e) => {
      const year = parseInt(e.date.substring(0, 4));
      const internalCost = getInternalCostRate(e.userId, year);
      return sum + ((e.duration / 3600) * internalCost.hourlyInternalCost);
    }, 0);
  };

  // 9. Calculate planned labour cost for project (using internal cost rate with salary markup)
  const getProjectPlannedLabourCost = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    if (!project || !project.plannedHours) return 0;
    
    const currentYear = new Date().getFullYear();
    const salaryMarkupFactor = getEffectiveSalaryMarkup(currentYear); // Use effective markup
    
    // Use average team internal cost rate (salary × markup factor ÷ 176)
    const avgInternalCostRate = users.reduce((sum, u) => {
      return sum + ((u.costRate * salaryMarkupFactor) / 176);
    }, 0) / users.length;
    
    return (project.plannedHours || 0) * avgInternalCostRate;
  };

  // 10. Calculate project realised profit
  const getProjectRealisedProfit = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return 0;
    
    const projectFee = project.budget || 0;
    const actualLabourCost = getProjectActualLabourCost(projectId);
    const actualProjectExpenses = getProjectExpenses(projectId);
    
    return projectFee - actualLabourCost - actualProjectExpenses;
  };

  // 11. Calculate project cost variance
  const getProjectCostVariance = (projectId) => {
    const plannedLabourCost = getProjectPlannedLabourCost(projectId);
    const plannedExpenses = projectExpenses
      .filter(e => e.projectId === projectId && e.status === 'planned')
      .reduce((sum, e) => sum + (e.amount || 0), 0);
    const plannedProjectCost = plannedLabourCost + plannedExpenses;
    
    const actualLabourCost = getProjectActualLabourCost(projectId);
    const actualExpenses = getProjectExpenses(projectId);
    const actualProjectCost = actualLabourCost + actualExpenses;
    
    return {
      plannedProjectCost,
      actualProjectCost,
      variance: actualProjectCost - plannedProjectCost,
      interpretation: actualProjectCost > plannedProjectCost ? 'over_budget' : 'under_budget'
    };
  };

  // 12. Calculate office realised profit
  const getOfficeRealisedProfit = (yearMonth) => {
    const totalProjectFees = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
    const totalDirectLabourCost = projects.reduce((sum, p) => sum + getProjectActualLabourCost(p.id), 0);
    const totalProjectExpenses = projects.reduce((sum, p) => sum + getProjectExpenses(p.id), 0);
    
    // Get yearly overheads and divide by 12 for monthly allocation
    const year = parseInt(yearMonth.substring(0, 4));
    const yearlyOverheads = officeOverheads
      .filter(o => o.year === year)
      .reduce((sum, o) => sum + (o.amount || 0), 0);
    const monthlyOverheads = yearlyOverheads / 12;
    
    return totalProjectFees - totalDirectLabourCost - totalProjectExpenses - monthlyOverheads;
  };

  // 13. Calculate capacity-adjusted profit
  const getCapacityAdjustedProfit = (yearMonth) => {
    const officeRealisedProfit = getOfficeRealisedProfit(yearMonth);
    const confirmedExcess = getOfficeConfirmedExcessSalaryVariance(yearMonth);
    
    return {
      officeRealisedProfit,
      confirmedExcessSalaryVariance: confirmedExcess,
      capacityAdjustedProfit: officeRealisedProfit - confirmedExcess,
      adjustment: confirmedExcess
    };
  };

  // 14. Get salary variance alerts for a user
  const getSalaryVarianceAlerts = (userId, yearMonth) => {
    const persistence = checkPersistence(userId, yearMonth);
    const currentMonth = persistence.months[2];
    
    if (!currentMonth || currentMonth.excessVariance === 0) return null;
    
    const consecutiveMonths = persistence.months.filter(m => m.excessVariance > 0).length;
    
    if (consecutiveMonths === 1) {
      return { level: 'yellow', month: 1, message: 'Excess detected - monitoring' };
    } else if (consecutiveMonths === 2) {
      return { level: 'orange', month: 2, message: 'Persistence warning - 2 consecutive months' };
    } else if (consecutiveMonths >= 3) {
      return { level: 'red', month: 3, message: 'Confirmed - capacity adjustment applied' };
    }
    
    return null;
  };



  // Get salary matrix data for a job role and level
  const getSalaryFromMatrix = (jobRole, jobLevel) => {
    if (!jobRole || jobLevel === undefined || jobLevel === null) {
      return { salary: 0, costRate: 0, markup: 0 };
    }
    const roleData = salaryMatrix[jobRole];
    if (!roleData || !roleData[jobLevel]) {
      return { salary: 0, costRate: 0, markup: 0 };
    }
    const data = roleData[jobLevel];
    const costRate = Math.round(data.salary / 176); // Monthly salary ÷ 176 hours
    return {
      salary: data.salary,
      costRate: costRate,
      markup: data.markup
    };
  };

  // Update salary matrix cell
  const updateSalaryMatrix = (jobRole, level, field, value) => {
    setSalaryMatrix(prev => ({
      ...prev,
      [jobRole]: prev[jobRole].map((item, idx) => 
        idx === level ? { ...item, [field]: parseFloat(value) || 0 } : item
      )
    }));
  };

  // Job roles list
  const jobRoles = [
    'Intern',
    'Junior Architect',
    'Medior Architect',
    'Project Architect',
    'Senior Architect',
    'Associate',
    'Partner',
    'Director',
    'Support'
  ];

  // Role level colors for visual encoding (circle fill)
  const roleColors = {
    'Intern': '#9ca3af',           // Light grey
    'Junior Architect': '#93c5fd',  // Light blue
    'Medior Architect': '#3b82f6',  // Blue
    'Project Architect': '#14b8a6', // Teal
    'Senior Architect': '#1e40af',  // Dark blue
    'Associate': '#9333ea',         // Purple
    'Partner': '#eab308',           // Gold
    'Director': '#1f2937',          // Dark charcoal
    'Support': '#22c55e'            // Green
  };

  // Helper: Get Monday of a given date's week
  const getMonday = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    return new Date(d.setDate(diff));
  };

  // Helper: Format week for display
  const formatWeek = (mondayDate) => {
    const monday = new Date(mondayDate);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return `${monday.getDate()} ${monday.toLocaleDateString('en-US', {month: 'short'})} - ${sunday.getDate()} ${sunday.toLocaleDateString('en-US', {month: 'short'})}`;
  };

  // Helper: Get actual hours logged for user/project/week
  const getActualHours = (userId, projectId, weekStart) => {
    const monday = new Date(weekStart);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    return timeEntries
      .filter(e => {
        if (e.userId !== userId || e.projectId !== projectId) return false;
        const entryDate = new Date(e.date);
        return entryDate >= monday && entryDate <= sunday;
      })
      .reduce((sum, e) => sum + (e.duration / 3600), 0);
  };

  // Helper: Get user's total allocated hours for a week
  const getUserWeekAllocated = (userId, weekStart) => {
    return allocations
      .filter(a => a.userId === userId && a.weekStart === weekStart)
      .reduce((sum, a) => sum + a.allocatedHours, 0);
  };

  // Helper: Get user's total actual hours for a week
  const getUserWeekActual = (userId, weekStart) => {
    const monday = new Date(weekStart);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    return timeEntries
      .filter(e => {
        if (e.userId !== userId) return false;
        const entryDate = new Date(e.date);
        return entryDate >= monday && entryDate <= sunday;
      })
      .reduce((sum, e) => sum + (e.duration / 3600), 0);
  };

  const getRate = (uid, date) => {
    const user = users.find(u => u.id === uid);
    if (!user) return { costRate: 0, markup: 0, revenueRate: 0 };
    const d = new Date(date);
    const ym = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const hist = rateHistory.filter(h => h.userId === uid && h.effectiveMonth <= ym).sort((a,b) => b.effectiveMonth.localeCompare(a.effectiveMonth));
    if (hist.length > 0) {
      const r = hist[0];
      return { costRate: r.costRate, markup: r.markup, revenueRate: r.costRate * (1 + r.markup/100) };
    }
    return { costRate: user.costRate, markup: user.markup, revenueRate: user.costRate * (1 + user.markup/100) };
  };

  const calcRev = (e) => (e.duration/3600) * getRate(e.userId, e.date).revenueRate;
  const calcCost = (e) => (e.duration/3600) * getRate(e.userId, e.date).costRate;

  const filterEntries = () => {
    let f = [...timeEntries];
    
    // Role-based filtering
    if (currentUser.role === 'supervisor') {
      // Supervisors see entries from their supervised projects only
      const supervisedProjectIds = getSupervisedProjects().map(p => p.id);
      f = f.filter(e => supervisedProjectIds.includes(e.projectId));
      // Apply user filter if selected
      if (filters.userId !== 'all') f = f.filter(e => e.userId === parseInt(filters.userId));
    } else if (currentUser.role !== 'admin') {
      // Regular users see only their own entries
      f = f.filter(e => e.userId === currentUser.id);
    } else if (filters.userId !== 'all') {
      // Admins can filter by user
      f = f.filter(e => e.userId === parseInt(filters.userId));
    }
    
    if (filters.projectId !== 'all') f = f.filter(e => e.projectId === parseInt(filters.projectId));
    if (filters.clientId !== 'all') {
      const cp = projects.filter(p => p.clientId === parseInt(filters.clientId)).map(p => p.id);
      f = f.filter(e => cp.includes(e.projectId));
    }
    if (filters.billable !== 'all') f = f.filter(e => e.billable === (filters.billable === 'true'));
    if (filters.startDate && filters.endDate) f = f.filter(e => e.date >= filters.startDate && e.date <= filters.endDate);
    return f.sort((a,b) => new Date(b.date) - new Date(a.date));
  };

  const exportCSV = () => {
    const f = filterEntries();
    const h = ['Date','User','Email','Client','Project','Stage','Description','Start time','End time','Hours','Billable','Tags','Amount'];
    const rows = f.map(e => {
      const u = users.find(x => x.id === e.userId);
      const p = projects.find(x => x.id === e.projectId);
      const c = clients.find(x => x.id === p?.clientId);
      const t = tasks.find(x => x.id === e.taskId);
      return [e.date, u?.name||'', u?.email||'', c?.name||'', p?.name||'', t?.name||'', e.description, '', '', (e.duration/3600).toFixed(2), e.billable?'Yes':'No', '', currentUser.role==='admin'?Math.round(calcRev(e)):''].map(x => `"${x}"`).join(',');
    });
    const csv = [h.join(','), ...rows].join('\n');
    const blob = new Blob([csv], {type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timetracker-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importCSV = (evt) => {
    const file = evt.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const txt = e.target.result;
        const lines = txt.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          setModal('importError');
          setForm({errorMessage: 'CSV file appears to be empty or has no data rows'});
          return;
        }

        // Check header to determine CSV format
        const header = lines[0].toLowerCase();
        const isTopTrackerFormat = header.includes('activity') && header.includes('duration_seconds') && header.includes('start_time');

        const imported = [];
        const errors = [];
        const newProjects = new Map();
        const newTasks = new Map();
        const newUsers = new Map();

        // Parse CSV line handling quoted fields
        const parseCSVLine = (line) => {
          const result = [];
          let current = '';
          let inQuotes = false;
          
          for (let j = 0; j < line.length; j++) {
            const char = line[j];
            const nextChar = line[j + 1];
            
            if (char === '"') {
              if (inQuotes && nextChar === '"') {
                current += '"';
                j++; // Skip next quote
              } else {
                inQuotes = !inQuotes;
              }
            } else if (char === ',' && !inQuotes) {
              result.push(current);
              current = '';
            } else {
              current += char;
            }
          }
          result.push(current); // Push last field
          return result;
        };

        // Skip header row, process data rows
        for (let i = 1; i < lines.length; i++) {
          try {
            const fields = parseCSVLine(lines[i]);

            if (isTopTrackerFormat) {
              // TopTracker CSV Format
              // Column A (0): activity = task
              // Column B (1): project = project
              // Column C (2): workers = users
              // Column D (3): duration: ignore
              // Column E (4): time: ignore
              // Column F (5): duration_seconds = time in seconds
              // Column G (6): keyboard_hits: ignore
              // Column H (7): mouse_clicks: ignore
              // Column I (8): screenshot_count: ignore
              // Column J (9): start_time: start Date and time
              // Column K (10): end_time: ignore

              const taskName = fields[0]?.trim() || 'General';
              const projectName = fields[1]?.trim();
              const workerName = fields[2]?.trim();
              const durationSeconds = parseInt(fields[5]) || 0;
              const startTimeStr = fields[9]?.trim();

              // Validate required fields
              if (!projectName || !workerName || durationSeconds === 0 || !startTimeStr) {
                errors.push(`Line ${i + 1}: Missing required data (project, worker, duration, or start_time)`);
                continue;
              }

              // Parse start_time to extract date (format: 2024-04-30T17:00:00+05:30)
              let entryDate = new Date().toISOString().split('T')[0];
              try {
                const dateMatch = startTimeStr.match(/^(\d{4}-\d{2}-\d{2})/);
                if (dateMatch) {
                  entryDate = dateMatch[1];
                } else {
                  errors.push(`Line ${i + 1}: Invalid start_time format "${startTimeStr}"`);
                }
              } catch (err) {
                errors.push(`Line ${i + 1}: Error parsing date from "${startTimeStr}"`);
              }

              // Find or create user
              let userId = currentUser.id;
              if (currentUser.role === 'admin' && workerName) {
                let user = users.find(u => u.name.toLowerCase() === workerName.toLowerCase());
                
                if (!user) {
                  // Check if we've already created this user in this import
                  if (newUsers.has(workerName.toLowerCase())) {
                    userId = newUsers.get(workerName.toLowerCase());
                  } else {
                    // Create new user with integer ID
                    const newUserId = Date.now() + Math.floor(Math.random() * 1000);
                    newUsers.set(workerName.toLowerCase(), newUserId);
                    userId = newUserId;
                  }
                } else {
                  userId = user.id;
                }
              }

              // Find or create project
              let projectId = projects[0]?.id || 1;
              if (projectName) {
                let project = projects.find(p => p.name.toLowerCase() === projectName.toLowerCase());
                
                if (!project) {
                  // Check if we've already created this project in this import
                  if (newProjects.has(projectName.toLowerCase())) {
                    projectId = newProjects.get(projectName.toLowerCase());
                  } else {
                    // Create new project
                    const newProjectId = Date.now() + Math.floor(Math.random() * 1000);
                    newProjects.set(projectName.toLowerCase(), newProjectId);
                    projectId = newProjectId;
                  }
                } else {
                  projectId = project.id;
                }
              }

              // Find or create task (only create if it matches approved list)
              let taskId = tasks[0]?.id || 1;
              if (taskName) {
                let task = tasks.find(t => t.name.toLowerCase() === taskName.toLowerCase());
                
                if (!task) {
                  // Map shorthand codes to specific stage IDs
                  const stageMapping = {
                    'cd': 2,      // CD AD
                    'sd': 4,      // SD AD
                    'dd': 6,      // DD AD
                    'td': 10,     // TD AD
                    'wd': 12,     // GFC 1
                    'id': 3,      // CD ID
                    'cc': 16      // CC
                  };
                  
                  const taskNameLower = taskName.toLowerCase().trim();
                  
                  // Check if it's a shorthand code
                  if (stageMapping[taskNameLower]) {
                    taskId = stageMapping[taskNameLower];
                  } else {
                    // List of full approved task names (case-insensitive)
                    const approvedTasks = [
                      'advance', 'cd ad', 'cd id', 'sd ad', 'sd id', 'dd ad', 'dd id', 
                      'aoc ad', 'aoc id', 'td ad', 'td id', 'gfc 1', 'gfc 2', 'gfc 3', 'completion', 'cc'
                    ];
                    
                    // Only create task if it matches approved list
                    if (approvedTasks.includes(taskNameLower)) {
                      // Check if we've already created this task in this import
                      if (newTasks.has(taskNameLower)) {
                        taskId = newTasks.get(taskNameLower);
                      } else {
                        // Find the matching default task by name
                        const matchingTask = tasks.find(t => t.name.toLowerCase() === taskNameLower);
                        if (matchingTask) {
                          taskId = matchingTask.id;
                        } else {
                          // Create new task
                          const newTaskId = Date.now() + Math.floor(Math.random() * 1000);
                          newTasks.set(taskNameLower, newTaskId);
                          taskId = newTaskId;
                        }
                      }
                    } else {
                      // Stage not in approved list, use default stage
                      taskId = tasks[0]?.id || 1;
                      errors.push(`Line ${i + 1}: Stage "${taskName}" not in approved list, using default stage`);
                    }
                  }
                } else {
                  taskId = task.id;
                }
              }

              // Convert duration from seconds to rounded minutes
              const durationMinutes = Math.round(durationSeconds / 60);
              const roundedDuration = round(durationMinutes) * 60; // Convert back to seconds

              imported.push({
                id: Date.now() + Math.floor(Math.random() * 1000),
                userId: userId,
                projectId: projectId,
                taskId: taskId,
                description: `${taskName} - ${projectName}`,
                duration: roundedDuration,
                date: entryDate,
                billable: true, // Default to billable for TopTracker imports
                notes: `Imported from TopTracker CSV (Worker: ${workerName})`,
                approved: false
              });

            } else {
              // Standard CSV Format (original code)
              if (fields.length < 10) {
                errors.push(`Line ${i + 1}: Insufficient columns (found ${fields.length}, need at least 10)`);
                continue;
              }

              const [date, uname, uemail, cname, pname, tname, desc, startTime, endTime, hrs, bill] = fields;

              if (!date && !hrs && !desc) {
                errors.push(`Line ${i + 1}: Missing critical data (date, hours, or description)`);
                continue;
              }

              let uid = currentUser.id;
              if (currentUser.role === 'admin' && (uname || uemail)) {
                const u = users.find(x => 
                  (uname && x.name.toLowerCase() === uname.toLowerCase()) || 
                  (uemail && x.email.toLowerCase() === uemail.toLowerCase())
                );
                if (u) uid = u.id;
              }

              let pid = projects[0]?.id || 1;
              if (pname) {
                const p = projects.find(x => x.name.toLowerCase() === pname.toLowerCase());
                if (p) {
                  pid = p.id;
                } else {
                  // Check if we've already created this project in this import
                  if (newProjects.has(pname.toLowerCase())) {
                    pid = newProjects.get(pname.toLowerCase());
                  } else {
                    // Create new project
                    const newProjectId = Date.now() + Math.floor(Math.random() * 1000);
                    newProjects.set(pname.toLowerCase(), newProjectId);
                    pid = newProjectId;
                  }
                }
              }

              let tid = tasks[0]?.id || 1;
              if (tname) {
                const tnameLower = tname.toLowerCase().trim();
                
                // Map shorthand codes to specific stage IDs
                const stageMapping = {
                  'cd': 2,      // CD AD
                  'sd': 4,      // SD AD
                  'dd': 6,      // DD AD
                  'td': 10,     // TD AD
                  'wd': 12,     // GFC 1
                  'id': 3,      // CD ID
                  'cc': 16      // CC
                };
                
                // Check if it's a shorthand code first
                if (stageMapping[tnameLower]) {
                  tid = stageMapping[tnameLower];
                } else {
                  // Try to find by full name
                  const t = tasks.find(x => x.name.toLowerCase() === tnameLower);
                  if (t) {
                    tid = t.id;
                  } else {
                    errors.push(`Line ${i + 1}: Stage "${tname}" not found, using default`);
                  }
                }
              }

              let duration = 0;
              if (hrs) {
                const hoursNum = parseFloat(hrs);
                if (!isNaN(hoursNum) && hoursNum > 0) {
                  duration = hoursNum * 3600;
                } else {
                  errors.push(`Line ${i + 1}: Invalid hours value "${hrs}"`);
                  continue;
                }
              } else {
                errors.push(`Line ${i + 1}: Missing hours value`);
                continue;
              }

              const rdur = round(duration / 60) * 60;

              let entryDate = new Date().toISOString().split('T')[0];
              if (date) {
                const parsedDate = new Date(date);
                if (!isNaN(parsedDate.getTime())) {
                  entryDate = parsedDate.toISOString().split('T')[0];
                } else {
                  errors.push(`Line ${i + 1}: Invalid date "${date}", using today`);
                }
              }

              imported.push({
                id: Date.now() + Math.floor(Math.random() * 1000),
                userId: uid,
                projectId: pid,
                taskId: tid,
                description: desc || 'Imported entry',
                duration: rdur,
                date: entryDate,
                billable: bill?.toLowerCase() === 'yes' || bill?.toLowerCase() === 'true',
                notes: 'Imported from CSV',
                approved: false
              });
            }
          } catch (rowError) {
            errors.push(`Line ${i + 1}: ${rowError.message}`);
          }
        }

        // Create new users, projects, and tasks
        if (currentUser.role === 'admin') {
          const usersToAdd = [];
          newUsers.forEach((userId, userName) => {
            // Generate email: firstname@architecturebrio.com
            const firstName = userName.trim().split(/\s+/)[0].toLowerCase();
            const email = `${firstName}@architecturebrio.com`;
            
            usersToAdd.push({
              id: userId,
              name: userName,
              email: email,
              role: 'user',
              jobRole: 'Junior Architect', // Default job role
              jobLevel: 0, // Default level
              teamId: null, // No team assigned yet
              costRate: 2900,
              markup: 70
            });
          });
          if (usersToAdd.length > 0) {
            setUsers([...users, ...usersToAdd]);
          }

          const projectsToAdd = [];
          newProjects.forEach((projectId, projectName) => {
            projectsToAdd.push({
              id: projectId,
              name: projectName,
              clientId: clients[0]?.id || 1,
              color: '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'),
              budget: 1000000,
              budgetAllocation: {},
              retainerConfig: {
                monthlyAmount: 0,
                startDate: null,
                totalMonths: 12,
                status: 'inactive',
                paidMonths: 0
              }
            });
          });
          if (projectsToAdd.length > 0) {
            setProjects([...projects, ...projectsToAdd]);
          }

          const tasksToAdd = [];
          newTasks.forEach((taskId, taskName) => {
            tasksToAdd.push({
              id: taskId,
              name: taskName
            });
          });
          if (tasksToAdd.length > 0) {
            setTasks([...tasks, ...tasksToAdd]);
          }
        }

        if (imported.length > 0) {
          setTimeEntries([...timeEntries, ...imported]);
        }

        // Show detailed results in modal
        let message = `Import complete!\n\n`;
        message += `✓ Successfully imported: ${imported.length} entries\n`;
        
        if (newUsers.size > 0) {
          message += `✓ Created ${newUsers.size} new user(s)\n`;
        }
        if (newProjects.size > 0) {
          message += `✓ Created ${newProjects.size} new project(s)\n`;
        }
        if (newTasks.size > 0) {
          message += `✓ Created ${newTasks.size} new stage(s)\n`;
        }
        
        if (errors.length > 0) {
          message += `\n⚠ Warnings/Errors: ${errors.length}\n\n`;
          message += `First few issues:\n${errors.slice(0, 5).join('\n')}`;
          if (errors.length > 5) {
            message += `\n... and ${errors.length - 5} more`;
          }
        }
        
        setForm({importMessage: message});
        setModal('importSuccess');
        evt.target.value = '';
      } catch (error) {
        console.error('Import error:', error);
        setForm({errorMessage: `Error importing CSV: ${error.message}\n\nPlease check that your CSV file matches the expected format.`});
        setModal('importError');
      }
    };
    reader.readAsText(file);
  };

  const addEntry = () => {
    if (!form.projectId || !form.taskId) { alert('Fill required fields (Project and Stage)'); return; }
    const dur = ((parseInt(form.hours)||0)*3600) + ((parseInt(form.minutes)||0)*60);
    if (dur === 0) { alert('Enter duration'); return; }
    const rdur = round(dur/60) * 60;
    const ne = {
      id: Date.now(), userId: parseInt(form.userId) || currentUser.id, projectId: parseInt(form.projectId),
      taskId: parseInt(form.taskId), description: form.description || '', duration: rdur,
      date: form.date || new Date().toISOString().split('T')[0], billable: form.billable || false,
      notes: form.notes || '', approved: false
    };
    setTimeEntries([ne, ...timeEntries]);
    if (form.isRepeating) {
      setRepeatingEntries([...repeatingEntries, {
        id: Date.now()+1, ...ne, frequency: form.repeatFrequency, startDate: ne.date,
        endDate: form.repeatEndDate || null, lastCreated: ne.date
      }]);
    }
    setModal(null);
    setForm({});
  };

  const updateEntry = () => {
    const dur = ((parseInt(editing.hours)||0)*3600) + ((parseInt(editing.minutes)||0)*60);
    const rdur = round(dur/60) * 60;
    setTimeEntries(timeEntries.map(e => e.id === editing.id ? {...editing, duration: rdur} : e));
    setEditing(null);
  };

  const getDaysInView = () => {
    const days = [];
    const start = new Date(calDate);
    if (calView === 'week') {
      start.setDate(start.getDate() - start.getDay());
      for (let i = 0; i < 7; i++) days.push(new Date(start.getTime() + i*86400000));
    } else {
      start.setDate(1);
      const m = start.getMonth();
      while (start.getMonth() === m) { 
        days.push(new Date(start)); 
        start.setDate(start.getDate()+1); 
      }
    }
    return days;
  };

  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: 'Raleway, sans-serif' }}>
      <div className="bg-white shadow-sm border-b" style={{ borderColor: '#000000' }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8" style={{ color: '#9F902A' }} />
              <div>
                <h1 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400, lineHeight: '18px', color: '#000000' }}>TimeTracker Pro</h1>
                <p className="text-sm text-slate-600" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{currentUser.name} ({currentUser.role})</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  if (window.confirm('⚠️ RESET ALL DATA?\n\nThis will:\n• Delete all imported users\n• Keep default users (Admin, Jane, Sam)\n• Clear all time entries\n• Reset to factory defaults\n\nThis cannot be undone!')) {
                    console.log('🔄 Resetting all data to defaults...');
                    
                    // Clear all localStorage
                    const keys = Object.keys(localStorage);
                    keys.forEach(key => {
                      if (key.startsWith('tt_')) {
                        localStorage.removeItem(key);
                      }
                    });
                    
                    console.log('✅ Data reset complete. Reloading page...');
                    
                    // Reload page to reinitialize with defaults
                    window.location.reload();
                  }
                }}
                className="px-3 py-2 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200 font-medium"
                title="Reset all data to factory defaults"
              >
                Reset Data
              </button>
              
              {/* Data Manager Button */}
              <button
                onClick={() => setModal('dataManagement')}
                className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all"
                style={{
                  background: '#9F902A',
                  color: '#FFFFFF'
                }}
                title="Export, Import, and Generate Test Data"
              >
                <Database className="w-4 h-4"/>
                Data Manager
              </button>
              
              <select value={currentUser.id} onChange={(e) => {
                console.log('=== SWITCH USER TRIGGERED ===');
                console.log('Event value:', e.target.value);
                
                const newUserId = parseInt(e.target.value);
                console.log('Parsed user ID:', newUserId);
                
                const u = users.find(x => x.id === newUserId);
                console.log('Found user:', u);
                
                if (u) { 
                  // Create a fresh copy of the user to ensure all fields are present
                  const freshUser = {
                    id: u.id,
                    name: u.name,
                    email: u.email,
                    role: u.role,
                    jobRole: u.jobRole,
                    jobLevel: u.jobLevel,
                    teamId: u.teamId,
                    costRate: u.costRate,
                    markup: u.markup
                  };
                  
                  console.log('Setting currentUser to:', freshUser);
                  setCurrentUser(freshUser); 
                  
                  console.log('Updating filters for role:', u.role);
                  setFilters({...filters, userId: (u.role==='admin' || u.role==='supervisor')?'all':u.id});
                  
                  // Reset to tracker view when switching to non-admin/supervisor for clean state
                  if (view === 'resources' && u.role !== 'admin' && u.role !== 'supervisor') {
                    console.log('Redirecting to tracker (user cannot access resources)');
                    setView('tracker');
                  }
                  
                  // Reset current week start for resources view
                  const today = new Date();
                  const day = today.getDay();
                  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
                  const monday = new Date(today.setDate(diff));
                  setCurrentWeekStart(monday.toISOString().split('T')[0]);
                  
                  console.log('=== SWITCH USER COMPLETE ===');
                }
              }} className="px-3 py-2 border rounded-lg text-sm bg-slate-50">
                {users.map(u => <option key={u.id} value={u.id}>Switch: {u.name} ({u.role})</option>)}
              </select>
              <div className="flex gap-1">
                {/* 1. Tracker */}
                <button 
                  onClick={() => setView('tracker')} 
                  className="px-5 py-2 text-sm transition-all"
                  style={{
                    fontWeight: view === 'tracker' ? 400 : 300,
                    color: view === 'tracker' ? '#000000' : '#666666',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: view === 'tracker' ? '2px solid #000000' : '2px solid transparent'
                  }}
                >
                  Tracker
                </button>
                
                {/* 2. Calendar */}
                <button 
                  onClick={() => setView('calendar')} 
                  className="px-5 py-2 text-sm transition-all"
                  style={{
                    fontWeight: view === 'calendar' ? 400 : 300,
                    color: view === 'calendar' ? '#000000' : '#666666',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: view === 'calendar' ? '2px solid #000000' : '2px solid transparent'
                  }}
                >
                  Calendar
                </button>
                
                {/* 3. Time Off */}
                <button 
                  onClick={() => setView('timeoff')} 
                  className="px-5 py-2 text-sm transition-all"
                  style={{
                    fontWeight: view === 'timeoff' ? 400 : 300,
                    color: view === 'timeoff' ? '#000000' : '#666666',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: view === 'timeoff' ? '2px solid #000000' : '2px solid transparent'
                  }}
                >
                  Time Off
                </button>
                
                {(currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
                  <>
                    {/* 4. Projects (renamed to Tracking) */}
                    <button 
                      onClick={() => setView('timeline')} 
                      className="px-5 py-2 text-sm transition-all"
                      style={{
                        fontWeight: view === 'timeline' ? 400 : 300,
                        color: view === 'timeline' ? '#000000' : '#666666',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: view === 'timeline' ? '2px solid #000000' : '2px solid transparent'
                      }}
                    >
                      Tracking
                    </button>
                  </>
                )}
                
                {/* 5. Team (Admin only) */}
                {currentUser.role === 'admin' && (
                  <button 
                    onClick={() => setView('team')} 
                    className="px-5 py-2 text-sm transition-all"
                    style={{
                      fontWeight: view === 'team' ? 400 : 300,
                      color: view === 'team' ? '#000000' : '#666666',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: view === 'team' ? '2px solid #000000' : '2px solid transparent'
                    }}
                  >
                    Team
                  </button>
                )}
                
                {/* 6. Resources (Admin/Supervisor) */}
                {(currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
                  <button 
                    onClick={() => setView('resources')} 
                    className="px-5 py-2 text-sm transition-all"
                    style={{
                      fontWeight: view === 'resources' ? 400 : 300,
                      color: view === 'resources' ? '#000000' : '#666666',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: view === 'resources' ? '2px solid #000000' : '2px solid transparent'
                    }}
                  >
                    Resources
                  </button>
                )}
                
                {/* 7. Manage */}
                <button 
                  onClick={() => setView('manage')} 
                  className="px-5 py-2 text-sm transition-all"
                  style={{
                    fontWeight: view === 'manage' ? 400 : 300,
                    color: view === 'manage' ? '#000000' : '#666666',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: view === 'manage' ? '2px solid #000000' : '2px solid transparent'
                  }}
                >
                  Manage
                </button>
                
                {/* 8. Accounting (Admin only) */}
                {currentUser.role === 'admin' && (
                  <button 
                    onClick={() => setView('accounting')} 
                    className="px-5 py-2 text-sm transition-all"
                    style={{
                      fontWeight: view === 'accounting' ? 400 : 300,
                      color: view === 'accounting' ? '#000000' : '#666666',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: view === 'accounting' ? '2px solid #000000' : '2px solid transparent'
                    }}
                  >
                    Accounting
                  </button>
                )}
                
                {/* 9. Reports */}
                <button 
                  onClick={() => setView('dashboard')} 
                  className="px-5 py-2 text-sm transition-all"
                  style={{
                    fontWeight: view === 'dashboard' ? 400 : 300,
                    color: view === 'dashboard' ? '#000000' : '#666666',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: view === 'dashboard' ? '2px solid #000000' : '2px solid transparent'
                  }}
                >
                  Reports
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {view === 'tracker' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold" style={{ fontFamily: 'Raleway, sans-serif', fontSize: '15px', fontWeight: 400, lineHeight: '18px' }}>Time Entries</h2>
                <button 
                  onClick={() => setModal('addTime')} 
                  className="px-6 py-3 rounded-lg flex items-center gap-2 transition-all"
                  style={{
                    background: '#9F902A',
                    color: '#ffffff',
                    border: 'none',
                    fontFamily: 'Raleway, sans-serif',
                    fontSize: '13px',
                    fontWeight: 400
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#7F7321'}
                  onMouseLeave={(e) => e.target.style.background = '#9F902A'}
                >
                  <Plus className="w-5 h-5"/>Add Time
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                {(currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
                  <select value={filters.userId} onChange={(e) => {setFilters({...filters, userId: e.target.value}); setCurrentPage(1);}} className="px-3 py-2 border rounded-lg">
                    <option value="all">All Users</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                )}
                <select value={filters.clientId} onChange={(e) => {setFilters({...filters, clientId: e.target.value}); setCurrentPage(1);}} className="px-3 py-2 border rounded-lg">
                  <option value="all">All Clients</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={filters.projectId} onChange={(e) => {setFilters({...filters, projectId: e.target.value}); setCurrentPage(1);}} className="px-3 py-2 border rounded-lg">
                  <option value="all">All Projects</option>
                  {(currentUser.role === 'supervisor' ? getSupervisedProjects() : getSortedProjects()).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <select value={filters.billable} onChange={(e) => {setFilters({...filters, billable: e.target.value}); setCurrentPage(1);}} className="px-3 py-2 border rounded-lg">
                  <option value="all">All Types</option>
                  <option value="true">Billable</option>
                  <option value="false">Non-Billable</option>
                </select>
              </div>

              <div className="flex gap-3 mb-4 items-center">
                <span className="text-sm font-medium text-slate-700">Date Range:</span>
                <input 
                  type="date" 
                  value={filters.startDate} 
                  onChange={(e) => {setFilters({...filters, startDate: e.target.value}); setCurrentPage(1);}} 
                  className="px-3 py-2 border rounded-lg text-sm"
                  placeholder="From"
                />
                <span className="text-slate-500">to</span>
                <input 
                  type="date" 
                  value={filters.endDate} 
                  onChange={(e) => {setFilters({...filters, endDate: e.target.value}); setCurrentPage(1);}} 
                  className="px-3 py-2 border rounded-lg text-sm"
                  placeholder="To"
                />
                {(filters.startDate || filters.endDate) && (
                  <button 
                    onClick={() => {setFilters({...filters, startDate: '', endDate: ''}); setCurrentPage(1);}} 
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm"
                  >
                    Clear
                  </button>
                )}
              </div>

              {selected.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 flex gap-2 flex-wrap items-center">
                  <span className="font-medium">{selected.length} selected</span>
                  <button onClick={() => {setTimeEntries(timeEntries.map(e => selected.includes(e.id)?{...e,billable:true}:e)); setSelected([]);}} className="px-3 py-1 bg-green-600 text-white rounded text-sm">Billable</button>
                  <button onClick={() => {setTimeEntries(timeEntries.map(e => selected.includes(e.id)?{...e,billable:false}:e)); setSelected([]);}} className="px-3 py-1 bg-slate-600 text-white rounded text-sm">Non-Billable</button>
                  {(currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
                    <button onClick={() => {setTimeEntries(timeEntries.map(e => selected.includes(e.id)?{...e,approved:true}:e)); setSelected([]);}} className="px-3 py-1 bg-blue-600 text-white rounded text-sm">Approve</button>
                  )}
                  <button onClick={() => {setModal('confirmDelete');}} className="px-3 py-1 bg-red-600 text-white rounded text-sm">Delete</button>
                </div>
              )}

              <div className="flex gap-2 mb-4 items-center">
                <label className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg cursor-pointer hover:bg-blue-100 text-sm font-medium">
                  <input 
                    type="checkbox" 
                    checked={filterEntries().length > 0 && selected.length === filterEntries().length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelected(filterEntries().map(entry => entry.id));
                      } else {
                        setSelected([]);
                      }
                    }}
                    className="w-4 h-4"
                  />
                  {selected.length === filterEntries().length && filterEntries().length > 0 ? 'Deselect All' : 'Select All'}
                </label>
                <button onClick={exportCSV} className="px-4 py-2 bg-slate-100 rounded-lg flex items-center gap-2 text-sm">
                  <Download className="w-4 h-4"/>Export
                </button>
                <label className="px-4 py-2 bg-slate-100 rounded-lg flex items-center gap-2 cursor-pointer text-sm">
                  <Upload className="w-4 h-4"/>Import
                  <input type="file" accept=".csv" onChange={importCSV} className="hidden"/>
                </label>
              </div>

              {(() => {
                const allFilteredEntries = filterEntries();
                const totalEntries = allFilteredEntries.length;
                const totalPages = Math.ceil(totalEntries / entriesPerPage);
                const startIndex = (currentPage - 1) * entriesPerPage;
                const endIndex = startIndex + entriesPerPage;
                const paginatedEntries = allFilteredEntries.slice(startIndex, endIndex);

                return (
                  <>
                    {totalEntries > 0 && (
                      <div className="text-sm text-slate-600 mb-3">
                        Showing {startIndex + 1}-{Math.min(endIndex, totalEntries)} of {totalEntries} entries
                      </div>
                    )}

                    <div className="space-y-2">
                      {totalEntries === 0 ? (
                        <div className="text-center py-12 text-slate-500">
                          <Clock className="w-12 h-12 mx-auto mb-3 text-slate-300"/>
                          <p>No entries found. Add your first time entry!</p>
                        </div>
                      ) : (
                        paginatedEntries.map(e => {
                          const u = users.find(x => x.id === e.userId);
                          const p = projects.find(x => x.id === e.projectId);
                          const t = tasks.find(x => x.id === e.taskId);
                          const c = clients.find(x => x.id === p?.clientId);
                          return (
                            <div key={e.id} className="flex items-center gap-3 p-4 border rounded-lg hover:bg-slate-50" style={{ fontFamily: 'Raleway, sans-serif', borderColor: '#e0e0e0' }}>
                              <input type="checkbox" checked={selected.includes(e.id)} onChange={(ev) => setSelected(ev.target.checked?[...selected,e.id]:selected.filter(id=>id!==e.id))} className="w-4 h-4"/>
                              <div className="w-1 h-12 rounded-full" style={{backgroundColor:p?.color}}/>
                              <div className="flex-1 grid grid-cols-4 gap-4 text-sm">
                                <div>
                                  <div className="text-xs text-slate-500" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Date</div>
                                  <div className="font-medium" style={{ fontWeight: 400, fontSize: '13px' }}>{e.date}</div>
                                  {(currentUser.role === 'admin' || currentUser.role === 'supervisor') && <div className="text-xs text-slate-600" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{u?.name}</div>}
                                </div>
                                <div>
                                  <div className="text-xs text-slate-500" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Client/Project</div>
                                  <div className="font-medium" style={{ fontWeight: 400, fontSize: '13px' }}>{c?.name}</div>
                                  <div className="text-xs text-slate-600" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{p?.name}</div>
                                </div>
                                <div>
                                  <div className="text-xs text-slate-500" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Stage</div>
                                  <div className="font-medium" style={{ fontWeight: 400, fontSize: '13px' }}>{t?.name}</div>
                                  <div className="text-xs text-slate-600 truncate" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{e.description}</div>
                                </div>
                                <div>
                                  <div className="font-bold" style={{ fontWeight: 400, fontSize: '13px' }}>{fmtTime(e.duration)}</div>
                                  {(currentUser.role === 'admin' || currentUser.role === 'supervisor') ? (
                                    <div className="text-xs" style={{ fontSize: '13px', fontWeight: 300, color: e.billable ? '#9F902A' : '#666666' }}>
                                      {e.billable ? fmtCurr(calcRev(e)) : 'Non-bill'}
                                    </div>
                                  ) : (
                                    <div className="text-xs" style={{ fontSize: '13px', fontWeight: 300, color: e.billable ? '#9F902A' : '#666666' }}>
                                      {e.billable ? 'Billable' : 'Non-billable'}
                                    </div>
                                  )}
                                  {e.approved && <div className="text-xs" style={{ fontSize: '13px', fontWeight: 300, color: '#9F902A' }}>✓ Approved</div>}
                                </div>
                              </div>
                              <button 
                                onClick={() => {const h=Math.floor(e.duration/3600); const m=Math.floor((e.duration%3600)/60); setEditing({...e,hours:h,minutes:m});}} 
                                className="p-2 rounded transition-all"
                                style={{ color: '#666666', background: 'transparent' }}
                                onMouseEnter={(e) => e.target.style.color = '#9F902A'}
                                onMouseLeave={(e) => e.target.style.color = '#666666'}
                              >
                                <Edit2 className="w-4 h-4"/>
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-between mt-6 pt-4 border-t">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                            currentPage === 1 
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          Previous
                        </button>
                        
                        <div className="text-sm text-slate-600">
                          Page {currentPage} of {totalPages}
                        </div>
                        
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                            currentPage === totalPages 
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          Next
                        </button>
                      </div>
                    )}

                    <div className="text-xs text-slate-500 text-center mt-2">
                      {entriesPerPage} entries per page
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}
        
        {view === 'calendar' && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold" style={{ fontFamily: 'Raleway, sans-serif', fontSize: '15px', fontWeight: 400, lineHeight: '18px' }}>Calendar</h2>
              <div className="flex gap-1">
                <button 
                  onClick={() => setCalView('week')} 
                  className="px-5 py-2 text-sm transition-all"
                  style={{
                    fontWeight: calView === 'week' ? 400 : 300,
                    color: calView === 'week' ? '#000000' : '#666666',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: calView === 'week' ? '2px solid #000000' : '2px solid transparent',
                    fontFamily: 'Raleway, sans-serif'
                  }}
                >
                  Week
                </button>
                <button 
                  onClick={() => setCalView('month')} 
                  className="px-5 py-2 text-sm transition-all"
                  style={{
                    fontWeight: calView === 'month' ? 400 : 300,
                    color: calView === 'month' ? '#000000' : '#666666',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: calView === 'month' ? '2px solid #000000' : '2px solid transparent',
                    fontFamily: 'Raleway, sans-serif'
                  }}
                >
                  Month
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between mb-4" style={{ fontFamily: 'Raleway, sans-serif' }}>
              <button 
                onClick={() => setCalDate(new Date(calDate.getTime()-(calView==='week'?7:30)*86400000))} 
                className="p-2 transition-all"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#666666',
                  fontSize: '13px'
                }}
                onMouseEnter={(e) => e.target.style.color = '#9F902A'}
                onMouseLeave={(e) => e.target.style.color = '#666666'}
              >
                ◄
              </button>
              <div className="text-lg font-semibold" style={{ fontSize: '15px', fontWeight: 400 }}>
                {calDate.toLocaleDateString('en-US', {month:'long', year:'numeric'})}
              </div>
              <button 
                onClick={() => setCalDate(new Date(calDate.getTime()+(calView==='week'?7:30)*86400000))} 
                className="p-2 transition-all"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#666666',
                  fontSize: '13px'
                }}
                onMouseEnter={(e) => e.target.style.color = '#9F902A'}
                onMouseLeave={(e) => e.target.style.color = '#666666'}
              >
                ►
              </button>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
                <div key={d} className="text-center font-bold py-2 text-sm">{d}</div>
              ))}
              {getDaysInView().map((day, idx) => {
                const ds = day.toISOString().split('T')[0];
                let de = timeEntries.filter(e => e.date === ds);
                if (currentUser.role !== 'admin' && currentUser.role !== 'supervisor') de = de.filter(e => e.userId === currentUser.id);
                const to = timeOff.filter(t => (currentUser.role === 'admin' || t.userId === currentUser.id) && ds >= t.startDate && ds <= t.endDate);
                const hol = holidays.find(h => h.date === ds);
                const hrs = de.reduce((s,e) => s+e.duration, 0)/3600;

                // Get project tracking dates for this day (admin and supervisor only)
                const projectDates = [];
                if (currentUser.role === 'admin' || currentUser.role === 'supervisor') {
                  const visibleProjects = currentUser.role === 'supervisor' ? getSupervisedProjects() : projects;
                  
                  visibleProjects.forEach(proj => {
                    if (!proj.stageTimeline) return;
                    
                    const standardStages = [
                      { key: 'advance', name: 'Advance' },
                      { key: 'cd_ad', name: 'CD AD' },
                      { key: 'cd_id', name: 'CD ID' },
                      { key: 'sd_ad', name: 'SD AD' },
                      { key: 'sd_id', name: 'SD ID' },
                      { key: 'dd_ad', name: 'DD AD' },
                      { key: 'dd_id', name: 'DD ID' },
                      { key: 'aoc_ad', name: 'AoC AD' },
                      { key: 'aoc_id', name: 'AoC ID' },
                      { key: 'td_ad', name: 'TD AD' },
                      { key: 'td_id', name: 'TD ID' },
                      { key: 'gfc1', name: 'GFC 1' },
                      { key: 'gfc2', name: 'GFC 2' },
                      { key: 'gfc3', name: 'GFC 3' },
                      { key: 'completion', name: 'Completion' },
                      { key: 'cc', name: 'CC' }
                    ];

                    standardStages.forEach(stage => {
                      const timeline = proj.stageTimeline[stage.key] || {};
                      
                      if (timeline.targetDate === ds) {
                        projectDates.push({ project: proj.name, stage: stage.name, type: 'Target', color: 'bg-blue-100 text-blue-700', icon: '📅' });
                      }
                      if (timeline.actualDate === ds) {
                        projectDates.push({ project: proj.name, stage: stage.name, type: 'Done', color: 'bg-green-100 text-green-700', icon: '✅' });
                      }
                      if (timeline.clientApprovalDate === ds) {
                        projectDates.push({ project: proj.name, stage: stage.name, type: 'Approved', color: 'bg-purple-100 text-purple-700', icon: '👍' });
                      }
                      if (timeline.invoiceDate === ds) {
                        projectDates.push({ project: proj.name, stage: stage.name, type: 'Invoice', color: 'bg-orange-100 text-orange-700', icon: '📄' });
                      }
                      if (timeline.paidDate === ds) {
                        projectDates.push({ project: proj.name, stage: stage.name, type: 'Paid', color: 'bg-emerald-100 text-emerald-700', icon: '💰' });
                      }
                    });
                  });
                }

                return (
                  <div key={idx} className={`border rounded p-2 min-h-24 ${hol?'bg-red-50':to.length?'bg-yellow-50':'bg-white'} overflow-y-auto max-h-40`} style={{ borderColor: '#e0e0e0', fontFamily: 'Raleway, sans-serif' }}>
                    <div className="font-medium text-sm mb-1" style={{ fontWeight: 400, fontSize: '13px' }}>{day.getDate()}</div>
                    {hol && <div className="text-xs text-red-600 mb-1 font-medium" style={{ fontSize: '13px', fontWeight: 400 }}>🎉 {hol.name}</div>}
                    {to.map(t => {
                      const u = users.find(x => x.id === t.userId);
                      return (
                        <div key={t.id} className="text-xs bg-yellow-200 rounded px-1 py-0.5 mb-1" style={{ fontSize: '13px', fontWeight: 300 }}>
                          {currentUser.role==='admin'?`${u?.name}: ${t.type}`:t.type}
                        </div>
                      );
                    })}
                    {hrs > 0 && <div className="text-xs font-bold mb-1" style={{ fontSize: '13px', fontWeight: 400, color: '#9F902A' }}>{hrs.toFixed(1)}h</div>}
                    {de.slice(0,2).map(e => {
                      const p = projects.find(x => x.id === e.projectId);
                      return (
                        <div key={e.id} className="text-xs truncate mb-0.5" style={{color:p?.color, fontSize: '13px', fontWeight: 300}}>
                          • {e.description}
                        </div>
                      );
                    })}
                    {de.length > 2 && <div className="text-xs text-slate-500" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>+{de.length-2} more</div>}
                    
                    {/* Project Tracking Dates */}
                    {projectDates.map((pd, pdIdx) => (
                      <div key={`pd-${pdIdx}`} className={`text-xs rounded px-1 py-0.5 mb-0.5 ${pd.color} font-medium`} title={`${pd.project} - ${pd.stage} - ${pd.type}`}>
                        {pd.icon} {pd.project} - {pd.stage}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button onClick={() => setModal('addTimeOff')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm flex items-center gap-2">
                <Plus className="w-4 h-4"/>Request Time Off
              </button>
              {currentUser.role === 'admin' && (
                <button onClick={() => setModal('addHoliday')} className="px-4 py-2 bg-slate-600 text-white rounded-lg text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4"/>Add Holiday
                </button>
              )}
              {(currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
                <>
                  <button onClick={exportToCalendar} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm flex items-center gap-2 hover:bg-green-700">
                    <Calendar className="w-4 h-4"/>Export to Microsoft Calendar
                  </button>
                  {lastCalendarSync && (
                    <span className="text-xs text-slate-500 ml-2">
                      Last exported: {new Date(lastCalendarSync).toLocaleString('en-IN', { 
                        dateStyle: 'short', 
                        timeStyle: 'short' 
                      })}
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Legend for Project Tracking Dates (Admin & Supervisor only) */}
            {(currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
              <div className="mt-6 bg-slate-50 border border-slate-200 rounded-lg p-4">
                <h4 className="font-semibold text-sm mb-3">📊 Project Tracking Legend</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded bg-blue-100 text-blue-700">📅 Target</span>
                    <span className="text-slate-600">Planned date</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded bg-green-100 text-green-700">✅ Done</span>
                    <span className="text-slate-600">Completed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded bg-purple-100 text-purple-700">👍 Approved</span>
                    <span className="text-slate-600">Client approved</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded bg-orange-100 text-orange-700">📄 Invoice</span>
                    <span className="text-slate-600">Invoice sent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-700">💰 Paid</span>
                    <span className="text-slate-600">Payment received</span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Hover over date markers to see full project and stage details
                </p>
                <div className="mt-3 pt-3 border-t">
                  <h5 className="text-xs font-semibold text-slate-700 mb-1">📤 Microsoft Calendar Integration</h5>
                  <p className="text-xs text-slate-600">
                    <strong>Phase 1 (Active):</strong> Export .ics file to import into Microsoft Outlook Calendar<br/>
                    <strong>Phase 2 (Coming Soon):</strong> Automatic two-way sync with projects@architecturebrio.com
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
        
        {view === 'dashboard' && (
          <div className="space-y-6" style={{ fontFamily: 'Raleway, sans-serif' }}>
            
            {/* Report Tabs - Admin Only */}
            {currentUser.role === 'admin' && (
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex gap-2 border-b">
                  <button
                    onClick={() => setForm({...form, reportTab: 'profitability'})}
                    className={`px-4 py-2 text-sm font-medium transition-all ${
                      (form.reportTab || 'profitability') === 'profitability'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    📊 Profitability Analysis
                  </button>
                  <button
                    onClick={() => setForm({...form, reportTab: 'salaryCost'})}
                    className={`px-4 py-2 text-sm font-medium transition-all ${
                      form.reportTab === 'salaryCost'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    💰 Salary Cost Analysis
                  </button>
                </div>
              </div>
            )}
            
            {/* Profitability Analysis Report */}
            {(form.reportTab || 'profitability') === 'profitability' && (
              <>
            {/* PROFITABILITY ANALYSIS - Admin & Supervisor Only */}
            {(currentUser.role === 'admin' || currentUser.role === 'supervisor') && (() => {
              const currentMonth = new Date().toISOString().substring(0, 7);
              
              return (
                <>
                  {/* Office-Level Profitability (Admin Only) */}
                  {currentUser.role === 'admin' && (() => {
                    const capacityAdjusted = getCapacityAdjustedProfit(currentMonth);
                    const confirmedExcess = capacityAdjusted.confirmedExcessSalaryVariance;
                    
                    return (
                      <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>
                            Office Profitability - {currentMonth}
                          </h3>
                          <button
                            onClick={() => {
                              // Generate financial report CSV
                              const headers = ['Metric', 'Value'];
                              const rows = [
                                ['Month', currentMonth],
                                ['Office Realised Profit', capacityAdjusted.officeRealisedProfit],
                                ['Confirmed Excess Salary Variance', capacityAdjusted.confirmedExcessSalaryVariance],
                                ['Capacity-Adjusted Profit', capacityAdjusted.capacityAdjustedProfit],
                                ['', ''],
                                ['Project', 'Fee', 'Labour Cost', 'Expenses', 'Realised Profit', 'Margin %']
                              ];
                              
                              projects.forEach(p => {
                                const fee = p.budget || 0;
                                const labour = getProjectActualLabourCost(p.id);
                                const exp = getProjectExpenses(p.id);
                                const profit = getProjectRealisedProfit(p.id);
                                const margin = fee > 0 ? (profit / fee * 100).toFixed(1) : 0;
                                rows.push([p.name, fee, labour, exp, profit, margin]);
                              });
                              
                              const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
                              const blob = new Blob([csv], {type:'text/csv'});
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `financial-report-${currentMonth}.csv`;
                              a.click();
                              URL.revokeObjectURL(url);
                            }}
                            className="px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
                            style={{
                              background: '#9F902A',
                              color: '#ffffff',
                              fontSize: '13px',
                              fontWeight: 400
                            }}
                            onMouseEnter={(e) => e.target.style.background = '#7F7321'}
                            onMouseLeave={(e) => e.target.style.background = '#9F902A'}
                          >
                            <Download className="w-4 h-4"/>
                            Export Report
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 mb-6">
                          <div className="p-4 border rounded-lg" style={{ borderColor: '#e0e0e0' }}>
                            <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                              Realised Profit
                            </div>
                            <div style={{ fontSize: '24px', fontWeight: 400, color: '#000000' }}>
                              {fmtCurr(capacityAdjusted.officeRealisedProfit)}
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666', marginTop: '4px' }}>
                              Fees - Labour - Expenses - Overheads
                            </div>
                          </div>
                          
                          <div className="p-4 border rounded-lg" style={{ borderColor: '#e0e0e0' }}>
                            <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                              Capacity Adjustment
                            </div>
                            <div style={{ fontSize: '24px', fontWeight: 400, color: confirmedExcess > 0 ? '#7F7321' : '#9F902A' }}>
                              {confirmedExcess > 0 ? '-' : ''}{fmtCurr(Math.abs(confirmedExcess))}
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666', marginTop: '4px' }}>
                              {confirmedExcess > 0 ? 'Sustained unpaid overtime (3+ months)' : 'No confirmed excess variance'}
                            </div>
                          </div>
                          
                          <div className="p-4 border rounded-lg" style={{ 
                            borderColor: '#9F902A', 
                            borderWidth: '2px',
                            backgroundColor: capacityAdjusted.capacityAdjustedProfit < 0 ? '#FFF8E1' : '#ffffff'
                          }}>
                            <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                              Capacity-Adjusted Profit
                            </div>
                            <div style={{ 
                              fontSize: '24px', 
                              fontWeight: 400, 
                              color: capacityAdjusted.capacityAdjustedProfit < 0 ? '#7F7321' : '#9F902A'
                            }}>
                              {fmtCurr(capacityAdjusted.capacityAdjustedProfit)}
                            </div>
                            <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666', marginTop: '4px' }}>
                              Management indicator (not accounting correction)
                            </div>
                          </div>
                        </div>
                        
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <p style={{ fontSize: '13px', fontWeight: 300, color: '#000000' }}>
                            💡 <strong>Note:</strong> Capacity-adjusted profit accounts for sustained unpaid overtime (tolerance band: 10%, persistence: 3 consecutive months). 
                            This is a management indicator, not an accounting correction. Realised profit remains unchanged.
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                  
                  {/* Project Profitability Table */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-xl font-bold mb-4" style={{ fontSize: '15px', fontWeight: 400 }}>
                      Project Profitability Analysis
                    </h3>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full" style={{ fontSize: '13px' }}>
                        <thead>
                          <tr className="border-b" style={{ borderColor: '#e0e0e0' }}>
                            <th className="text-left p-3" style={{ fontWeight: 400 }}>Project</th>
                            <th className="text-right p-3" style={{ fontWeight: 400 }}>Fee</th>
                            <th className="text-right p-3" style={{ fontWeight: 400 }}>Labour Cost</th>
                            <th className="text-right p-3" style={{ fontWeight: 400 }}>Expenses</th>
                            <th className="text-right p-3" style={{ fontWeight: 400 }}>Realised Profit</th>
                            <th className="text-right p-3" style={{ fontWeight: 400 }}>Margin %</th>
                            {currentUser.role === 'admin' && (
                              <th className="text-right p-3" style={{ fontWeight: 400 }}>Cost Variance</th>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {projects.map(project => {
                            const client = clients.find(c => c.id === project.clientId);
                            const fee = project.budget || 0;
                            const labourCost = getProjectActualLabourCost(project.id);
                            const expenses = getProjectExpenses(project.id);
                            const realisedProfit = getProjectRealisedProfit(project.id);
                            const margin = fee > 0 ? (realisedProfit / fee) * 100 : 0;
                            const costVariance = currentUser.role === 'admin' ? getProjectCostVariance(project.id) : null;
                            
                            return (
                              <tr key={project.id} className="border-b hover:bg-slate-50" style={{ borderColor: '#e0e0e0' }}>
                                <td className="p-3">
                                  <div style={{ fontWeight: 400 }}>{project.name}</div>
                                  <div style={{ fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{client?.name}</div>
                                </td>
                                <td className="text-right p-3" style={{ fontWeight: 300 }}>{fmtCurr(fee)}</td>
                                <td className="text-right p-3" style={{ fontWeight: 300 }}>{fmtCurr(labourCost)}</td>
                                <td className="text-right p-3" style={{ fontWeight: 300 }}>{fmtCurr(expenses)}</td>
                                <td className="text-right p-3" style={{ 
                                  fontWeight: 400,
                                  color: realisedProfit < 0 ? '#7F7321' : realisedProfit < fee * 0.15 ? '#666666' : '#9F902A'
                                }}>
                                  {fmtCurr(realisedProfit)}
                                </td>
                                <td className="text-right p-3" style={{ fontWeight: 300 }}>
                                  {margin.toFixed(1)}%
                                </td>
                                {currentUser.role === 'admin' && costVariance && (
                                  <td className="text-right p-3" style={{ 
                                    fontWeight: 300,
                                    color: costVariance.variance > 0 ? '#7F7321' : '#9F902A'
                                  }}>
                                    {costVariance.variance > 0 ? '+' : ''}{fmtCurr(costVariance.variance)}
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  
                  {/* Salary Variance Alerts */}
                  {currentUser.role === 'admin' && (() => {
                    const usersWithAlerts = users.map(user => ({
                      user,
                      alert: getSalaryVarianceAlerts(user.id, currentMonth),
                      variance: calculateSalaryVariance(user.id, currentMonth)
                    })).filter(u => u.alert !== null);
                    
                    if (usersWithAlerts.length === 0) return null;
                    
                    return (
                      <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-xl font-bold mb-4" style={{ fontSize: '15px', fontWeight: 400 }}>
                          Salary Variance Alerts
                        </h3>
                        
                        <div className="space-y-2">
                          {usersWithAlerts.map(({user, alert, variance}) => (
                            <div 
                              key={user.id} 
                              className={`p-4 border-l-4 rounded cursor-pointer hover:shadow-md transition-all ${
                                alert.level === 'red' ? 'bg-red-50 border-red-500' :
                                alert.level === 'orange' ? 'bg-orange-50 border-orange-500' :
                                'bg-yellow-50 border-yellow-500'
                              }`}
                              onClick={() => {
                                setForm({ salaryVarianceUserId: user.id, salaryVarianceMonth: currentMonth });
                                setModal('salaryVarianceDetail');
                              }}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div style={{ fontSize: '13px', fontWeight: 400 }}>
                                    {alert.level === 'red' ? '🔴' : alert.level === 'orange' ? '🟠' : '🟡'} {user.name}
                                  </div>
                                  <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                                    {alert.message} • Click for details
                                  </div>
                                  <div style={{ fontSize: '13px', fontWeight: 300, marginTop: '8px' }}>
                                    Recorded: {variance.recordedHours.toFixed(1)}h / Contracted: {variance.contractedHours}h
                                    {' • '}Variance: {fmtCurr(variance.variance)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <p style={{ fontSize: '13px', fontWeight: 300 }}>
                            <strong>Alert System:</strong> 🟡 Month 1 (monitoring) → 🟠 Month 2 (persistence warning) → 🔴 Month 3 (confirmed, capacity adjustment applied)
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </>
              );
            })()}
            
            {/* Existing Dashboard Stats */}
            {(() => {
              let de = [...timeEntries];
              if (currentUser.role !== 'admin') de = de.filter(e => e.userId === currentUser.id);
              const totH = de.reduce((s,e) => s+e.duration, 0)/3600;
              const billH = de.filter(e => e.billable).reduce((s,e) => s+e.duration, 0)/3600;
              const totR = de.reduce((s,e) => s+calcRev(e), 0);
              const totC = de.reduce((s,e) => s+calcCost(e), 0);
              
              // Calculate weekly trend (last 8 weeks)
              const weeklyData = [];
              for (let i = 7; i >= 0; i--) {
                const weekStart = new Date();
                weekStart.setDate(weekStart.getDate() - (i * 7) - weekStart.getDay());
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekStart.getDate() + 6);
                const weekEntries = de.filter(e => {
                  const d = new Date(e.date);
                  return d >= weekStart && d <= weekEnd;
                });
                const hrs = weekEntries.reduce((s,e) => s+e.duration, 0)/3600;
                const billHrs = weekEntries.filter(e => e.billable).reduce((s,e) => s+e.duration, 0)/3600;
                weeklyData.push({
                  week: `${weekStart.getMonth()+1}/${weekStart.getDate()}`,
                  total: parseFloat(hrs.toFixed(1)),
                  billable: parseFloat(billHrs.toFixed(1))
                });
              }

              // Calculate this month vs last month
              const now = new Date();
              const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
              const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
              const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
              
              const thisMonthEntries = de.filter(e => new Date(e.date) >= thisMonthStart);
              const lastMonthEntries = de.filter(e => {
                const d = new Date(e.date);
                return d >= lastMonthStart && d <= lastMonthEnd;
              });
              
              const thisMonthHours = thisMonthEntries.reduce((s,e) => s+e.duration, 0)/3600;
              const lastMonthHours = lastMonthEntries.reduce((s,e) => s+e.duration, 0)/3600;
              const monthChange = lastMonthHours > 0 ? ((thisMonthHours - lastMonthHours) / lastMonthHours * 100) : 0;
              
              const pStats = projects.map(p => {
                const pe = de.filter(e => e.projectId === p.id);
                const hrs = pe.reduce((s,e) => s+e.duration, 0)/3600;
                const rev = pe.reduce((s,e) => s+calcRev(e), 0);
                const cost = pe.reduce((s,e) => s+calcCost(e), 0);
                const c = clients.find(x => x.id === p.clientId);
                return {...p, client:c, hours:hrs, revenue:rev, cost, profit:rev-cost};
              }).filter(p => p.hours > 0).sort((a,b) => b.revenue - a.revenue);

              const uStats = currentUser.role === 'admin' ? users.map(u => {
                const ue = de.filter(e => e.userId === u.id);
                const hrs = ue.reduce((s,e) => s+e.duration, 0)/3600;
                const rev = ue.reduce((s,e) => s+calcRev(e), 0);
                const cost = ue.reduce((s,e) => s+calcCost(e), 0);
                return {...u, hours:hrs, revenue:rev, cost, profit:rev-cost};
              }).filter(u => u.hours > 0).sort((a,b) => b.hours - a.hours) : [];

              // Utilization rate (for admin)
              const workingDaysThisMonth = Math.floor((now.getDate() / new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()) * 22); // avg 22 working days/month
              const expectedHours = currentUser.role === 'admin' ? users.length * workingDaysThisMonth * 8 : workingDaysThisMonth * 8;
              const utilization = expectedHours > 0 ? (thisMonthHours / expectedHours * 100) : 0;

              return (
                <>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      {currentUser.role === 'admin' ? '📊 Organization-wide statistics' : 
                       currentUser.role === 'supervisor' ? `📊 Statistics for your supervised projects (${getSupervisedProjects().length} projects)` :
                       `📊 Your personal statistics (${currentUser.name})`}
                    </p>
                  </div>

                  <div className={`grid ${(currentUser.role === 'admin' || currentUser.role === 'supervisor') ? 'grid-cols-4' : 'grid-cols-2'} gap-4`} style={{ fontFamily: 'Raleway, sans-serif' }}>
                    <div className="bg-white rounded-lg shadow p-6">
                      <div className="text-sm text-slate-600 mb-1" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Total Hours</div>
                      <div className="text-3xl font-bold text-slate-800" style={{ fontSize: '32px', fontWeight: 400, color: '#000000' }}>{totH.toFixed(1)}h</div>
                      <div className="text-xs text-slate-500 mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>Across all projects</div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6">
                      <div className="text-sm text-slate-600 mb-1" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Billable Hours</div>
                      <div className="text-3xl font-bold" style={{ fontSize: '32px', fontWeight: 400, color: '#9F902A' }}>{billH.toFixed(1)}h</div>
                      <div className="text-xs text-slate-500 mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{totH > 0 ? ((billH/totH)*100).toFixed(0) : 0}% of total</div>
                    </div>
                    {(currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
                      <>
                        <div className="bg-white rounded-lg shadow p-6">
                          <div className="text-sm text-slate-600 mb-1" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Revenue</div>
                          <div className="text-3xl font-bold" style={{ fontSize: '32px', fontWeight: 400, color: '#9F902A' }}>{fmtCurr(totR)}</div>
                          <div className="text-xs text-slate-500 mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>Total billed</div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6">
                          <div className="text-sm text-slate-600 mb-1" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Profit</div>
                          <div className="text-3xl font-bold" style={{ fontSize: '32px', fontWeight: 400, color: '#7F7321' }}>{fmtCurr(totR - totC)}</div>
                          <div className="text-xs text-slate-500 mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>Revenue - Cost</div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Analytics & Insights */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-xl font-bold mb-4">📈 Insights & Analytics</h3>
                    
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="border rounded-lg p-4">
                        <div className="text-sm text-slate-600 mb-1">This Month</div>
                        <div className="text-2xl font-bold">{thisMonthHours.toFixed(1)}h</div>
                        <div className={`text-sm mt-1 flex items-center gap-1 ${monthChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {monthChange >= 0 ? '↑' : '↓'} {Math.abs(monthChange).toFixed(1)}% vs last month
                        </div>
                      </div>
                      {currentUser.role === 'admin' && (
                        <div className="border rounded-lg p-4">
                          <div className="text-sm text-slate-600 mb-1">Utilization Rate</div>
                          <div className="text-2xl font-bold">{utilization.toFixed(1)}%</div>
                          <div className="text-xs text-slate-500 mt-1">
                            {thisMonthHours.toFixed(0)}h / {expectedHours.toFixed(0)}h expected
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Weekly Trend Chart */}
                    <div className="mb-6">
                      <h4 className="font-semibold mb-3">Weekly Hours Trend (Last 8 Weeks)</h4>
                      <div className="flex items-end justify-between h-48 gap-2">
                        {weeklyData.map((week, idx) => {
                          const maxHours = Math.max(...weeklyData.map(w => w.total), 1);
                          const totalHeight = (week.total / maxHours) * 100;
                          const billableHeight = (week.billable / maxHours) * 100;
                          return (
                            <div key={idx} className="flex-1 flex flex-col items-center">
                              <div className="w-full relative" style={{height: '160px'}}>
                                <div className="absolute bottom-0 w-full flex flex-col items-center gap-1">
                                  {week.total > 0 && (
                                    <>
                                      <div className="w-full bg-blue-500 rounded-t transition-all" style={{height: `${totalHeight}%`}} title={`Total: ${week.total}h`}/>
                                      <div className="text-xs font-medium text-slate-700">{week.total}h</div>
                                    </>
                                  )}
                                </div>
                              </div>
                              <div className="text-xs text-slate-500 mt-2">{week.week}</div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-center gap-4 mt-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-blue-500 rounded"/>
                          <span>Total Hours</span>
                        </div>
                      </div>
                    </div>

                    {/* Billable vs Non-Billable Pie Chart */}
                    <div className="mb-6">
                      <h4 className="font-semibold mb-3">Billable vs Non-Billable Distribution</h4>
                      <div className="flex items-center gap-8">
                        <div className="relative w-32 h-32">
                          <svg viewBox="0 0 100 100" className="transform -rotate-90">
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="20"/>
                            <circle 
                              cx="50" 
                              cy="50" 
                              r="40" 
                              fill="none" 
                              stroke="#10b981" 
                              strokeWidth="20"
                              strokeDasharray={`${totH > 0 ? (billH/totH)*251.2 : 0} 251.2`}
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                              <div className="text-2xl font-bold">{totH > 0 ? ((billH/totH)*100).toFixed(0) : 0}%</div>
                              <div className="text-xs text-slate-600">Billable</div>
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between p-2 bg-green-50 rounded">
                            <span className="text-sm font-medium text-green-700">Billable</span>
                            <span className="text-sm font-bold">{billH.toFixed(1)}h ({totH > 0 ? ((billH/totH)*100).toFixed(0) : 0}%)</span>
                          </div>
                          <div className="flex items-center justify-between p-2 bg-slate-50 rounded">
                            <span className="text-sm font-medium text-slate-700">Non-Billable</span>
                            <span className="text-sm font-bold">{(totH - billH).toFixed(1)}h ({totH > 0 ? (((totH-billH)/totH)*100).toFixed(0) : 0}%)</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Top Projects Bar Chart */}
                    {pStats.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3">Top Projects by Hours</h4>
                        <div className="space-y-2">
                          {pStats.slice(0, 5).map(p => {
                            const maxHours = pStats[0]?.hours || 1;
                            const percentage = (p.hours / maxHours) * 100;
                            return (
                              <div key={p.id} className="flex items-center gap-3">
                                <div className="w-24 text-sm font-medium truncate">{p.name}</div>
                                <div className="flex-1 bg-slate-200 rounded-full h-6 overflow-hidden">
                                  <div 
                                    className="h-full rounded-full flex items-center px-2 text-xs font-medium text-white transition-all"
                                    style={{width: `${percentage}%`, backgroundColor: p.color}}
                                  >
                                    {p.hours.toFixed(1)}h
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-xl font-bold mb-4">Project Breakdown</h3>
                    {pStats.length === 0 ? (
                      <div className="text-center py-8 text-slate-500">No project data yet. Add some time entries!</div>
                    ) : (
                      <div className="space-y-3">
                        {pStats.map(p => (
                          <div key={p.id} className="border rounded-lg p-4">
                            <div className="flex justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{backgroundColor:p.color}}/>
                                <div>
                                  <div className="font-bold">{p.name}</div>
                                  <div className="text-sm text-slate-600">{p.client?.name}</div>
                                </div>
                              </div>
                              {currentUser.role === 'admin' && (
                                <div className="text-right text-sm">
                                  <div>Budget: {fmtCurr(p.budget)}</div>
                                  <div className={p.revenue > p.budget ? 'text-red-600 font-medium' : 'text-green-600'}>
                                    {((p.revenue/p.budget)*100).toFixed(0)}% used
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className={`grid ${currentUser.role==='admin'?'grid-cols-4':'grid-cols-1'} gap-4 text-sm`}>
                              <div>
                                <div className="text-slate-600">Hours</div>
                                <div className="font-bold text-lg">{p.hours.toFixed(1)}h</div>
                              </div>
                              {currentUser.role === 'admin' && (
                                <>
                                  <div>
                                    <div className="text-slate-600">Revenue</div>
                                    <div className="font-bold text-lg text-blue-600">{fmtCurr(p.revenue)}</div>
                                  </div>
                                  <div>
                                    <div className="text-slate-600">Cost</div>
                                    <div className="font-bold text-lg text-orange-600">{fmtCurr(p.cost)}</div>
                                  </div>
                                  <div>
                                    <div className="text-slate-600">Profit</div>
                                    <div className="font-bold text-lg text-green-600">{fmtCurr(p.profit)}</div>
                                  </div>
                                </>
                              )}
                            </div>
                            {currentUser.role === 'admin' && (
                              <div className="mt-3">
                                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                                  <div className={`h-full rounded-full transition-all ${p.revenue > p.budget ? 'bg-red-500' : 'bg-green-500'}`} style={{width: `${Math.min((p.revenue/p.budget)*100, 100)}%`}}/>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {currentUser.role === 'admin' && uStats.length > 0 && (
                    <div className="bg-white rounded-lg shadow p-6">
                      <h3 className="text-xl font-bold mb-4">Team Performance</h3>
                      <div className="space-y-3">
                        {uStats.map(u => (
                          <div key={u.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                              <div className="font-bold">{u.name}</div>
                              <div className="text-sm text-slate-600">{u.email}</div>
                            </div>
                            <div className="grid grid-cols-4 gap-6 text-right text-sm">
                              <div>
                                <div className="text-slate-600">Hours</div>
                                <div className="font-bold text-lg">{u.hours.toFixed(1)}h</div>
                              </div>
                              <div>
                                <div className="text-slate-600">Revenue</div>
                                <div className="font-bold text-lg text-blue-600">{fmtCurr(u.revenue)}</div>
                              </div>
                              <div>
                                <div className="text-slate-600">Cost</div>
                                <div className="font-bold text-lg text-orange-600">{fmtCurr(u.cost)}</div>
                              </div>
                              <div>
                                <div className="text-slate-600">Profit</div>
                                <div className="font-bold text-lg text-green-600">{fmtCurr(u.profit)}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-xl font-bold mb-4">Stage Analysis</h3>
                    <p className="text-sm text-slate-600 mb-4">Time spent on each stage across all projects</p>
                    {(() => {
                      const tStats = tasks.map(t => {
                        const te = de.filter(e => e.taskId === t.id);
                        const hrs = te.reduce((s,e) => s+e.duration, 0)/3600;
                        const rev = currentUser.role === 'admin' ? te.reduce((s,e) => s+calcRev(e), 0) : 0;
                        const cost = currentUser.role === 'admin' ? te.reduce((s,e) => s+calcCost(e), 0) : 0;
                        const projectCount = [...new Set(te.map(e => e.projectId))].length;
                        return {...t, hours:hrs, revenue:rev, cost, profit:rev-cost, projectCount, entryCount: te.length};
                      }).filter(t => t.hours > 0).sort((a,b) => b.hours - a.hours);

                      if (tStats.length === 0) {
                        return <div className="text-center py-8 text-slate-500">No task data yet</div>;
                      }

                      return (
                        <div className="space-y-3">
                          {tStats.map(t => (
                            <div key={t.id} className="border rounded-lg p-4">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <div className="font-bold text-lg">{t.name}</div>
                                  <div className="text-sm text-slate-600">
                                    Used in {t.projectCount} {t.projectCount === 1 ? 'project' : 'projects'} • {t.entryCount} {t.entryCount === 1 ? 'entry' : 'entries'}
                                  </div>
                                </div>
                              </div>
                              <div className={`grid ${currentUser.role==='admin'?'grid-cols-4':'grid-cols-1'} gap-4 text-sm`}>
                                <div>
                                  <div className="text-slate-600">Total Hours</div>
                                  <div className="font-bold text-lg">{t.hours.toFixed(1)}h</div>
                                </div>
                                {currentUser.role === 'admin' && (
                                  <>
                                    <div>
                                      <div className="text-slate-600">Revenue</div>
                                      <div className="font-bold text-lg text-blue-600">{fmtCurr(t.revenue)}</div>
                                    </div>
                                    <div>
                                      <div className="text-slate-600">Cost</div>
                                      <div className="font-bold text-lg text-orange-600">{fmtCurr(t.cost)}</div>
                                    </div>
                                    <div>
                                      <div className="text-slate-600">Profit</div>
                                      <div className="font-bold text-lg text-green-600">{fmtCurr(t.profit)}</div>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  {/* ACCOUNTING & PROFITABILITY ANALYSIS (Admin Only) */}
                  {currentUser.role === 'admin' && (
                    <>
                      <div className="bg-white rounded-lg shadow p-6 mt-6">
                        <h3 className="text-xl font-bold mb-4" style={{ fontSize: '15px', fontWeight: 400, fontFamily: 'Raleway, sans-serif' }}>
                          💰 Office Profitability Analysis
                        </h3>
                        
                        {(() => {
                          const currentMonth = new Date().toISOString().substring(0, 7);
                          const capacityAdjusted = getCapacityAdjustedProfit(currentMonth);
                          
                          return (
                            <div className="space-y-4">
                              <div className="grid grid-cols-3 gap-4">
                                <div className="border rounded-lg p-4" style={{ borderColor: '#e0e0e0', fontFamily: 'Raleway, sans-serif' }}>
                                  <div className="text-sm mb-1" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                                    Office Realised Profit
                                  </div>
                                  <div className="text-2xl font-bold" style={{ fontSize: '24px', fontWeight: 400, color: '#000000' }}>
                                    {fmtCurr(capacityAdjusted.officeRealisedProfit)}
                                  </div>
                                  <div className="text-xs mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                                    Total revenue minus all costs
                                  </div>
                                </div>
                                
                                <div className="border rounded-lg p-4" style={{ borderColor: '#e0e0e0', fontFamily: 'Raleway, sans-serif' }}>
                                  <div className="text-sm mb-1" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                                    Capacity Adjustment
                                  </div>
                                  <div className="text-2xl font-bold" style={{ fontSize: '24px', fontWeight: 400, color: capacityAdjusted.adjustment > 0 ? '#FF6B6B' : '#9F902A' }}>
                                    -{fmtCurr(capacityAdjusted.adjustment)}
                                  </div>
                                  <div className="text-xs mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                                    Confirmed overtime (3mo)
                                  </div>
                                </div>
                                
                                <div className="border rounded-lg p-4" style={{ borderColor: '#e0e0e0', fontFamily: 'Raleway, sans-serif', background: '#FFF8E1' }}>
                                  <div className="text-sm mb-1" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                                    Capacity-Adjusted Profit
                                  </div>
                                  <div className="text-2xl font-bold" style={{ fontSize: '24px', fontWeight: 400, color: '#000000' }}>
                                    {fmtCurr(capacityAdjusted.capacityAdjustedProfit)}
                                  </div>
                                  <div className="text-xs mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                                    Sustainable profitability
                                  </div>
                                </div>
                              </div>
                              
                              {capacityAdjusted.adjustment > 0 && (
                                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                  <p className="text-sm" style={{ fontSize: '13px', fontWeight: 300, color: '#C05621' }}>
                                    ⚠️ <strong>Capacity Signal:</strong> The office has {fmtCurr(capacityAdjusted.adjustment)} in confirmed excess salary variance,
                                    indicating sustained unpaid overtime across the team. This adjustment reflects structural capacity constraints.
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>

                      {/* Project Profitability Breakdown */}
                      <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-xl font-bold mb-4" style={{ fontSize: '15px', fontWeight: 400, fontFamily: 'Raleway, sans-serif' }}>
                          📊 Project Profitability & Cost Variance
                        </h3>
                        
                        <div className="space-y-3">
                          {projects.map(project => {
                            const realisedProfit = getProjectRealisedProfit(project.id);
                            const costVariance = getProjectCostVariance(project.id);
                            const labourCost = getProjectActualLabourCost(project.id);
                            const expenses = getProjectExpenses(project.id);
                            const client = clients.find(c => c.id === project.clientId);
                            
                            return (
                              <div key={project.id} className="border rounded-lg p-4" style={{ borderColor: '#e0e0e0', fontFamily: 'Raleway, sans-serif' }}>
                                <div className="flex justify-between items-start mb-3">
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }}/>
                                      <h4 className="font-bold" style={{ fontSize: '13px', fontWeight: 400 }}>{project.name}</h4>
                                    </div>
                                    <div className="text-xs" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                                      {client?.name} • Budget: {fmtCurr(project.budget)}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="font-bold" style={{ fontSize: '13px', fontWeight: 400, color: realisedProfit >= 0 ? '#9F902A' : '#FF6B6B' }}>
                                      Profit: {fmtCurr(realisedProfit)}
                                    </div>
                                    <div className="text-xs" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                                      {project.budget > 0 ? ((realisedProfit / project.budget) * 100).toFixed(1) : 0}% margin
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-3 text-sm">
                                  <div>
                                    <div className="text-xs" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Labour Cost</div>
                                    <div style={{ fontSize: '13px', fontWeight: 400 }}>{fmtCurr(labourCost)}</div>
                                  </div>
                                  <div>
                                    <div className="text-xs" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Expenses</div>
                                    <div style={{ fontSize: '13px', fontWeight: 400 }}>{fmtCurr(expenses)}</div>
                                  </div>
                                  <div>
                                    <div className="text-xs" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>Cost Variance</div>
                                    <div style={{ fontSize: '13px', fontWeight: 400, color: costVariance.variance > 0 ? '#FF6B6B' : '#9F902A' }}>
                                      {costVariance.variance >= 0 ? '+' : ''}{fmtCurr(costVariance.variance)}
                                    </div>
                                  </div>
                                </div>
                                
                                {Math.abs(costVariance.variance) > 0 && (
                                  <div className={`mt-2 text-xs px-2 py-1 rounded ${costVariance.variance > 0 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                                    {costVariance.variance > 0 ? '⚠️ Over budget' : '✓ Under budget'} by {fmtCurr(Math.abs(costVariance.variance))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Salary Variance & Alerts */}
                      <div className="bg-white rounded-lg shadow p-6">
                        <h3 className="text-xl font-bold mb-4" style={{ fontSize: '15px', fontWeight: 400, fontFamily: 'Raleway, sans-serif' }}>
                          ⏱️ Salary Variance & Capacity Signals
                        </h3>
                        <p className="text-sm mb-4" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                          Monitoring overtime patterns (10% tolerance, 3-month persistence required)
                        </p>
                        
                        <div className="space-y-2">
                          {users.map(user => {
                            const currentMonth = new Date().toISOString().substring(0, 7);
                            const alert = getSalaryVarianceAlerts(user.id, currentMonth);
                            const variance = calculateSalaryVariance(user.id, currentMonth);
                            const withTolerance = applyToleranceBand(variance);
                            
                            if (!alert && withTolerance && withTolerance.withinTolerance) return null;
                            
                            return (
                              <div 
                                key={user.id} 
                                className={`border rounded-lg p-3 ${
                                  alert?.level === 'red' ? 'bg-red-50 border-red-200' :
                                  alert?.level === 'orange' ? 'bg-orange-50 border-orange-200' :
                                  alert?.level === 'yellow' ? 'bg-yellow-50 border-yellow-200' :
                                  'border-slate-200'
                                }`}
                                style={{ fontFamily: 'Raleway, sans-serif' }}
                              >
                                <div className="flex justify-between items-start">
                                  <div>
                                    <div className="font-medium" style={{ fontSize: '13px', fontWeight: 400 }}>
                                      {alert?.level === 'red' && '🔴 '}
                                      {alert?.level === 'orange' && '🟠 '}
                                      {alert?.level === 'yellow' && '🟡 '}
                                      {user.name}
                                    </div>
                                    <div className="text-xs" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                                      {user.jobRole} • {variance?.recordedHours.toFixed(1)}h recorded vs 176h contracted
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="font-bold" style={{ fontSize: '13px', fontWeight: 400, color: '#FF6B6B' }}>
                                      +{withTolerance ? fmtCurr(withTolerance.excessVariance) : '₹0'}
                                    </div>
                                    <div className="text-xs" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                                      excess variance
                                    </div>
                                  </div>
                                </div>
                                {alert && (
                                  <div className="mt-2 text-xs" style={{ fontSize: '13px', fontWeight: 300 }}>
                                    {alert.message}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </>
              );
            })()}
            </>
            )}
            
            {/* Salary Cost Analysis Report */}
            {form.reportTab === 'salaryCost' && currentUser.role === 'admin' && (
              <div className="space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>
                        💰 Salary Cost Analysis
                      </h3>
                      <p className="text-sm mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                        Annual salary costs with month-by-month breakdown and bonus tracking
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={form.salaryReportYear || new Date().getFullYear()}
                        onChange={(e) => setForm({...form, salaryReportYear: parseInt(e.target.value)})}
                        className="px-3 py-2 border rounded-lg text-sm"
                      >
                        {Array.from({ length: 10 }, (_, i) => {
                          const year = new Date().getFullYear() - 5 + i;
                          return <option key={year} value={year}>{year}</option>;
                        })}
                      </select>
                      <button
                        onClick={() => {
                          const year = form.salaryReportYear || new Date().getFullYear();
                          const headers = ['User', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Total Salary', 'Bonuses', 'Total Cost'];
                          const rows = users.map(u => {
                            const costData = calculateYearlySalaryCost(u.id, year);
                            const monthValues = (costData.monthlyBreakdown || []).map(m => m.salary);
                            return [
                              u.name,
                              ...monthValues,
                              costData.totalSalary,
                              costData.totalBonuses,
                              costData.totalCost
                            ];
                          });
                          
                          const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
                          const blob = new Blob([csv], {type:'text/csv'});
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `salary-cost-analysis-${year}.csv`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 flex items-center gap-2"
                      >
                        <Download className="w-4 h-4"/>
                        Export CSV
                      </button>
                    </div>
                  </div>
                  
                  {users.filter(u => u.costRate > 0).map(u => {
                    const year = form.salaryReportYear || new Date().getFullYear();
                    const costData = calculateYearlySalaryCost(u.id, year);
                    
                    // Group months by salary amount to show periods
                    const periods = [];
                    let currentPeriod = null;
                    
                    (costData.monthlyBreakdown || []).forEach((month, idx) => {
                      if (!currentPeriod || currentPeriod.salary !== month.salary) {
                        if (currentPeriod) {
                          periods.push(currentPeriod);
                        }
                        currentPeriod = {
                          salary: month.salary,
                          startMonth: month.month,
                          endMonth: month.month,
                          months: 1
                        };
                      } else {
                        currentPeriod.endMonth = month.month;
                        currentPeriod.months++;
                      }
                    });
                    if (currentPeriod) periods.push(currentPeriod);
                    
                    return (
                      <div key={u.id} className="border rounded-lg p-4 mb-4">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="font-bold text-lg">{u.name}</div>
                            <div className="text-sm text-slate-600">{u.email}</div>
                            {u.jobRole && u.jobLevel !== undefined && (
                              <div className="text-xs text-slate-500 mt-1">
                                {u.jobRole} - Level {u.jobLevel}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-blue-600">
                              ₹{costData.totalCost.toLocaleString()}
                            </div>
                            <div className="text-xs text-slate-600">Total {year} Cost</div>
                          </div>
                        </div>
                        
                        {/* Salary Periods */}
                        <div className="bg-slate-50 rounded-lg p-3 mb-3">
                          <div className="text-xs font-semibold text-slate-700 mb-2">Salary Periods:</div>
                          {periods.map((period, idx) => {
                            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                            const startMonthName = monthNames[period.startMonth - 1];
                            const endMonthName = monthNames[period.endMonth - 1];
                            const periodLabel = period.startMonth === period.endMonth 
                              ? startMonthName 
                              : `${startMonthName}-${endMonthName}`;
                            const periodTotal = period.salary * period.months;
                            
                            return (
                              <div key={idx} className="text-sm text-slate-700 mb-1">
                                • {periodLabel}: ₹{period.salary.toLocaleString()} × {period.months} {period.months === 1 ? 'month' : 'months'} = ₹{periodTotal.toLocaleString()}
                              </div>
                            );
                          })}
                        </div>
                        
                        {/* Bonuses Breakdown */}
                        {costData.totalBonuses > 0 && (
                          <div className="bg-green-50 rounded-lg p-3 mb-3">
                            <div className="text-xs font-semibold text-green-800 mb-2">Bonuses ({year}):</div>
                            <div className="grid grid-cols-4 gap-2 text-sm">
                              {['q1', 'q2', 'q3', 'q4'].map((q, idx) => {
                                const amount = costData.bonusBreakdown?.[q] || 0;
                                return amount > 0 && (
                                  <div key={q} className="text-slate-700">
                                    Q{idx + 1}: ₹{amount.toLocaleString()}
                                  </div>
                                );
                              })}
                            </div>
                            <div className="text-sm font-semibold text-green-800 mt-2 pt-2 border-t border-green-200">
                              Total Bonuses: ₹{costData.totalBonuses.toLocaleString()}
                            </div>
                          </div>
                        )}
                        
                        {/* Totals */}
                        <div className="grid grid-cols-3 gap-4 text-sm border-t pt-3">
                          <div>
                            <div className="text-slate-600">Total Salary</div>
                            <div className="font-bold text-lg">₹{costData.totalSalary.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-slate-600">Bonuses</div>
                            <div className="font-bold text-lg text-green-600">₹{costData.totalBonuses.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-slate-600">Total Cost</div>
                            <div className="font-bold text-lg text-blue-600">₹{costData.totalCost.toLocaleString()}</div>
                          </div>
                        </div>
                        
                        {/* Salary History */}
                        {u.salaryHistory && u.salaryHistory.length > 0 && (
                          <details className="mt-3">
                            <summary className="text-xs font-medium text-slate-600 cursor-pointer hover:text-slate-800">
                              📜 View Salary History ({u.salaryHistory.length} revisions)
                            </summary>
                            <div className="mt-2 space-y-1 pl-3 border-l-2 border-slate-200">
                              {u.salaryHistory.sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate)).map((h, idx) => (
                                <div key={idx} className="text-xs text-slate-600 py-1">
                                  <span className="font-medium">{h.effectiveDate}</span>: ₹{h.salary.toLocaleString()}
                                  {h.reason && <span className="text-slate-500"> - {h.reason}</span>}
                                </div>
                              ))}
                            </div>
                          </details>
                        )}
                      </div>
                    );
                  })}
                  
                  {/* Organization Totals */}
                  {(() => {
                    const year = form.salaryReportYear || new Date().getFullYear();
                    const totalSalary = users.reduce((sum, u) => sum + calculateYearlySalaryCost(u.id, year).totalSalary, 0);
                    const totalBonuses = users.reduce((sum, u) => sum + calculateYearlySalaryCost(u.id, year).totalBonuses, 0);
                    const totalCost = totalSalary + totalBonuses;
                    
                    return (
                      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mt-6">
                        <h4 className="font-bold text-lg mb-4 text-blue-900">Organization Totals ({year})</h4>
                        <div className="grid grid-cols-3 gap-6 text-center">
                          <div>
                            <div className="text-sm text-blue-700 mb-1">Total Salaries</div>
                            <div className="text-3xl font-bold text-blue-900">₹{totalSalary.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-sm text-blue-700 mb-1">Total Bonuses</div>
                            <div className="text-3xl font-bold text-green-700">₹{totalBonuses.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-sm text-blue-700 mb-1">Total Annual Cost</div>
                            <div className="text-3xl font-bold text-blue-900">₹{totalCost.toLocaleString()}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </div>
        )}
        
        {view === 'team' && currentUser.role === 'admin' && (
          <div className="space-y-6">
            {/* Teams Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Teams</h2>
                  <p className="text-sm text-slate-600 mt-1">Manage teams, colors, and supervisors (single source of truth for resource allocation)</p>
                </div>
                <button onClick={() => setModal('addTeam')} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                  <Plus className="w-4 h-4"/>Add Team
                </button>
              </div>

              <div className="space-y-3">
                {teams.map(team => {
                  const teamMembers = users.filter(u => u.teamId === team.id);
                  const supervisors = users.filter(u => team.supervisorIds?.includes(u.id));
                  
                  return (
                    <div key={team.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div 
                              className="w-6 h-6 rounded-full border-4" 
                              style={{ 
                                borderColor: team.color,
                                borderStyle: 'solid'
                              }}
                              title="Team Color (used in resource allocation)"
                            />
                            <div className="font-bold text-lg">{team.name}</div>
                            <span className="px-3 py-1 rounded text-sm font-medium bg-slate-100 text-slate-700">
                              {teamMembers.length} {teamMembers.length === 1 ? 'member' : 'members'}
                            </span>
                          </div>
                          
                          {supervisors.length > 0 && (
                            <div className="text-sm text-slate-600 mb-2">
                              <strong>Supervisors:</strong> {supervisors.map(s => s.name).join(', ')}
                            </div>
                          )}
                          
                          <div className="text-sm text-slate-600">
                            <strong>Members:</strong> {teamMembers.length > 0 ? teamMembers.map(m => m.name).join(', ') : 'No members assigned'}
                          </div>
                        </div>
                        
                        <button 
                          onClick={() => {
                            // Get current members based on actual user.teamId assignments
                            const currentMembers = users.filter(u => u.teamId === team.id).map(u => u.id);
                            
                            setForm({
                              editTeamId: team.id,
                              teamName: team.name,
                              teamColor: team.color || team.outlineColor || '#3b82f6',
                              teamSupervisors: team.supervisorIds || [],
                              teamMembers: currentMembers
                            });
                            setModal('editTeam');
                          }}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-2 rounded"
                        >
                          <Edit2 className="w-4 h-4"/>
                        </button>
                      </div>
                      
                      {/* Team Member Breakdown by Role */}
                      <div className="mt-3 pt-3 border-t">
                        <div className="text-xs font-semibold text-slate-600 mb-2">Role Breakdown:</div>
                        <div className="flex flex-wrap gap-2">
                          {jobRoles.map(role => {
                            const count = teamMembers.filter(m => m.jobRole === role).length;
                            if (count === 0) return null;
                            return (
                              <div 
                                key={role} 
                                className="px-2 py-1 rounded text-xs font-medium"
                                style={{ 
                                  backgroundColor: roleColors[role] + '33',
                                  color: roleColors[role],
                                  border: `1px solid ${roleColors[role]}`
                                }}
                              >
                                {count} {role}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Team Members Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Team Members</h2>
                  <p className="text-sm text-slate-600 mt-1">Manage team members, roles, and project assignments</p>
                </div>
                <button onClick={() => setModal('addUser')} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                  <Plus className="w-4 h-4"/>Add Team Member
                </button>
              </div>
              
              <div className="space-y-3">
                {users.sort((a, b) => a.name.localeCompare(b.name)).map(u => {
                  const supervisedProjects = u.role === 'supervisor' 
                    ? projects.filter(p => p.supervisors?.includes(u.id))
                    : [];
                  const userTeam = teams.find(t => t.id === u.teamId);
                  
                  return (
                  <div key={u.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {/* Visual Marker: Circle with role color fill and team color solid outline */}
                          {u.jobRole && userTeam && (
                            <div 
                              className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold border-4"
                              style={{ 
                                backgroundColor: roleColors[u.jobRole],
                                borderColor: userTeam.color,
                                borderStyle: 'solid'
                              }}
                              title={`${u.jobRole} - ${userTeam.name}`}
                            >
                              {u.name.split(' ').map(n => n[0]).join('')}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-lg">{u.name}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                u.role==='admin'?'bg-purple-100 text-purple-700':
                                u.role==='supervisor'?'bg-blue-100 text-blue-700':
                                'bg-slate-100 text-slate-700'
                              }`}>
                                {u.role}
                              </span>
                              {u.jobRole && (
                                <span 
                                  className="px-2 py-0.5 rounded text-xs font-medium text-white"
                                  style={{ backgroundColor: roleColors[u.jobRole] }}
                                >
                                  {u.jobRole} - L{u.jobLevel}
                                </span>
                              )}
                              {userTeam && (
                                <span 
                                  className="px-2 py-0.5 rounded text-xs font-medium border-2"
                                  style={{ 
                                    borderColor: userTeam.color,
                                    borderStyle: 'solid',
                                    color: userTeam.color
                                  }}
                                >
                                  {userTeam.name}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-slate-600 mb-1">{u.email}</div>
                        {u.role === 'supervisor' && supervisedProjects.length > 0 && (
                          <div className="mt-2 text-xs text-blue-600 bg-blue-50 inline-block px-2 py-1 rounded">
                            Supervises: {supervisedProjects.map(p => p.name).join(', ')}
                          </div>
                        )}
                      </div>
                      <button 
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const currentYear = new Date().getFullYear();
                          const yearBonuses = u.bonuses?.[currentYear] || { q1: 0, q2: 0, q3: 0, q4: 0 };
                          setForm({
                            editUserId: u.id,
                            userName: u.name,
                            userEmail: u.email,
                            userRole: u.role,
                            jobRole: u.jobRole,
                            jobLevel: u.jobLevel,
                            costRate: u.costRate,
                            markup: u.markup,
                            contractedHours: u.contractedHours || 176,
                            teamId: u.teamId || null,
                            bonusYear: currentYear,
                            bonusQ1: yearBonuses.q1 || 0,
                            bonusQ2: yearBonuses.q2 || 0,
                            bonusQ3: yearBonuses.q3 || 0,
                            bonusQ4: yearBonuses.q4 || 0
                          });
                          setModal('editUser');
                        }} 
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-2 rounded cursor-pointer"
                        title="Edit user"
                      >
                        <Edit2 className="w-4 h-4"/>
                      </button>
                    </div>
                    
                    {(() => {
                      const currentYear = new Date().getFullYear();
                      const internalCost = getInternalCostRate(u.id, currentYear);
                      
                      return (
                        <div className="grid grid-cols-3 gap-4 bg-gradient-to-br from-slate-50 to-slate-100 p-3 rounded-lg">
                          <div>
                            <div className="text-xs text-slate-600 mb-1">Monthly Salary</div>
                            <div className="font-bold text-slate-800">{fmtCurr(u.costRate)}</div>
                          </div>
                          <div>
                            <div className="text-xs text-slate-600 mb-1">Internal Cost Rate</div>
                            <div className="font-bold text-blue-600">
                              ₹{(internalCost.hourlyInternalCost && !isNaN(internalCost.hourlyInternalCost) ? Math.round(internalCost.hourlyInternalCost) : 0).toLocaleString('en-IN')}/h
                            </div>
                            <div className="text-xs text-slate-500 italic mt-0.5">
                              {internalCost.totalAnnualBonus > 0 ? (
                                <>
                                  (₹{u.costRate.toLocaleString()} + ₹{Math.round(internalCost.monthlyBonusEquivalent).toLocaleString()}) × {internalCost.salaryMarkupFactor.toFixed(3)} ÷ {internalCost.contractedHours}h
                                </>
                              ) : (
                                <>
                                  ₹{u.costRate.toLocaleString()} × {internalCost.salaryMarkupFactor.toFixed(3)} ÷ {internalCost.contractedHours}h
                                </>
                              )}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-slate-600 mb-1">Contracted Hours</div>
                            <div className="font-bold text-slate-800">{internalCost.contractedHours}h/month</div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Salary Matrix</h2>
                  <p className="text-sm text-slate-600 mt-1">Monthly salary by job role and level (0-20). Markup is calculated office-wide in Accounting.</p>
                </div>
                {!isEditingMatrix ? (
                  <button 
                    onClick={() => {
                      setIsEditingMatrix(true);
                      setTempSalaryMatrix(JSON.parse(JSON.stringify(salaryMatrix))); // Deep copy
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
                  >
                    <Edit2 className="w-4 h-4"/>
                    Edit Matrix
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        setSalaryMatrix(tempSalaryMatrix);
                        setIsEditingMatrix(false);
                        setTempSalaryMatrix(null);
                      }}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
                    >
                      ✓ Update Matrix
                    </button>
                    <button 
                      onClick={() => {
                        setIsEditingMatrix(false);
                        setTempSalaryMatrix(null);
                      }}
                      className="bg-slate-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-700"
                    >
                      <X className="w-4 h-4"/>
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {isEditingMatrix && (
                <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 font-medium">
                    ⚠️ <strong>Edit Mode Active:</strong> Make your changes, then click "Update Matrix" to save or "Cancel" to discard changes.
                  </p>
                </div>
              )}

              <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  💡 <strong>How it works:</strong> Set monthly salaries for each job role and level. Internal cost rates (which include bonuses and markup) are automatically calculated and shown in the Team Members section.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b-2 border-slate-300">
                      <th className="p-3 text-left font-semibold sticky left-0 bg-slate-100 z-10">Job Role</th>
                      {Array.from({ length: 21 }, (_, i) => (
                        <th key={i} className="p-2 text-center font-semibold whitespace-nowrap">
                          L{i}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {jobRoles.map((jobRole, roleIdx) => (
                      <tr key={jobRole} className={`border-b hover:bg-slate-50 ${roleIdx % 2 === 0 ? 'bg-white' : 'bg-slate-25'}`}>
                        <td className="p-3 font-medium sticky left-0 bg-white z-10 border-r">
                          {jobRole}
                          {jobRole === 'Support' && <span className="text-xs text-slate-500 ml-2">(Non-billable)</span>}
                        </td>
                        {Array.from({ length: 21 }, (_, level) => {
                          const currentMatrix = isEditingMatrix ? tempSalaryMatrix : salaryMatrix;
                          const data = currentMatrix[jobRole]?.[level] || { salary: 0, markup: 0 };
                          const costRate = Math.round(data.salary / 176);
                          
                          return (
                            <td key={level} className="p-1 border-r whitespace-nowrap">
                              <div className="min-w-[100px]">
                                <input
                                  type="number"
                                  value={data.salary || ''}
                                  onChange={(e) => {
                                    if (isEditingMatrix) {
                                      setTempSalaryMatrix(prev => ({
                                        ...prev,
                                        [jobRole]: prev[jobRole].map((item, idx) => 
                                          idx === level ? { ...item, salary: parseFloat(e.target.value) || 0 } : item
                                        )
                                      }));
                                    }
                                  }}
                                  className={`w-full px-3 py-1.5 text-sm border rounded ${isEditingMatrix ? 'focus:ring-1 focus:ring-blue-500 bg-white' : 'bg-slate-50 cursor-not-allowed'}`}
                                  placeholder="0"
                                  title="Monthly Salary (₹)"
                                  disabled={!isEditingMatrix}
                                  style={{ minWidth: '110px' }}
                                />
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 text-xs text-slate-600 bg-slate-50 p-3 rounded">
                <p className="font-semibold mb-1">Note:</p>
                <p>• Each cell shows the <strong>Monthly Salary (₹)</strong> for that job role and level</p>
                <p className="mt-2">• Markup is calculated office-wide in the Accounting page and applies to all employees equally</p>
                <p>• Internal cost rate includes salary + bonuses and is shown in the Team Members section above</p>
              </div>
            </div>
          </div>
        )}
        
        {view === 'resources' && (currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
          <div className="space-y-6" key={`resources-${allocations.length}`}>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Raleway, sans-serif' }}>Resource Allocation & Workload</h2>
                    <p className="text-sm text-slate-600">Allocate team members to projects and manage capacity</p>
                  </div>
                  
                  {/* Toggle between Team and Project views - BRIO Style */}
                  <div className="flex gap-1" style={{ fontFamily: 'Raleway, sans-serif' }}>
                    <button
                      onClick={() => setResourceView('team')}
                      className="px-5 py-2 text-sm transition-all"
                      style={{
                        fontWeight: resourceView === 'team' ? 400 : 300,
                        color: resourceView === 'team' ? '#000000' : '#666666',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: resourceView === 'team' ? '2px solid #000000' : '2px solid transparent'
                      }}
                    >
                      By Team
                    </button>
                    <button
                      onClick={() => setResourceView('project')}
                      className="px-5 py-2 text-sm transition-all"
                      style={{
                        fontWeight: resourceView === 'project' ? 400 : 300,
                        color: resourceView === 'project' ? '#000000' : '#666666',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: resourceView === 'project' ? '2px solid #000000' : '2px solid transparent'
                      }}
                    >
                      By Project
                    </button>
                  </div>
                </div>
              </div>

              {(() => {
                // Generate next 5 weeks
                const weeks = [];
                for (let i = 0; i < 5; i++) {
                  const weekMonday = new Date(currentWeekStart);
                  weekMonday.setDate(weekMonday.getDate() + (i * 7));
                  weeks.push(weekMonday.toISOString().split('T')[0]);
                }

                // Get teams to display based on role
                const visibleTeams = currentUser.role === 'admin' 
                  ? teams 
                  : teams.filter(t => t.supervisorIds?.includes(currentUser.id));

                // Get projects to display based on role
                const visibleProjects = currentUser.role === 'admin'
                  ? getSortedProjects()
                  : getSupervisedProjects();

                return (
                  <>
                    {/* Week Navigation */}
                    <div className="flex items-center justify-between mb-6">
                      <button
                        onClick={() => {
                          const prevWeek = new Date(currentWeekStart);
                          prevWeek.setDate(prevWeek.getDate() - 7);
                          setCurrentWeekStart(prevWeek.toISOString().split('T')[0]);
                        }}
                        className="px-3 py-2 transition-all"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#666666',
                          fontFamily: 'Raleway, sans-serif',
                          fontSize: '13px',
                          fontWeight: 300,
                          cursor: 'pointer'
                        }}
                        onMouseEnter={(e) => e.target.style.color = '#9F902A'}
                        onMouseLeave={(e) => e.target.style.color = '#666666'}
                      >
                        ◄
                      </button>

                      <div className="text-center" style={{ fontFamily: 'Raleway, sans-serif' }}>
                        <div className="text-lg font-semibold" style={{ fontSize: '15px', fontWeight: 400 }}>5-Week View</div>
                        <div className="text-sm text-slate-600" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                          {formatWeek(weeks[0])} → {formatWeek(weeks[4])}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          const nextWeek = new Date(currentWeekStart);
                          nextWeek.setDate(nextWeek.getDate() + 7);
                          setCurrentWeekStart(nextWeek.toISOString().split('T')[0]);
                        }}
                        className="px-3 py-2 transition-all"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#666666',
                          fontFamily: 'Raleway, sans-serif',
                          fontSize: '13px',
                          fontWeight: 300,
                          cursor: 'pointer'
                        }}
                        onMouseEnter={(e) => e.target.style.color = '#9F902A'}
                        onMouseLeave={(e) => e.target.style.color = '#666666'}
                      >
                        ►
                      </button>
                    </div>

                    {/* Team View */}
                    {resourceView === 'team' && (
                      <>
                        {/* Info Banner */}
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                          <p className="text-sm text-blue-800">
                            📊 <strong>Visual Legend:</strong> Circle fill color = Role level • Solid outline = Team • Default capacity = 40h/week
                          </p>
                        </div>

                        {/* Teams View */}
                        <div className="space-y-6">
                          {visibleTeams.map(team => {
                        const teamMembers = users.filter(u => u.teamId === team.id).sort((a, b) => {
                          // Sort by role hierarchy
                          const roleOrder = {'Director': 0, 'Partner': 1, 'Associate': 2, 'Senior Architect': 3, 'Project Architect': 4, 'Medior Architect': 5, 'Junior Architect': 6, 'Intern': 7, 'Support': 8};
                          return (roleOrder[a.jobRole] || 99) - (roleOrder[b.jobRole] || 99);
                        });

                        if (teamMembers.length === 0) return null;

                        // Calculate team totals per week
                        const teamTotals = weeks.map(weekStart => {
                          const allocated = teamMembers.reduce((sum, member) => 
                            sum + getUserWeekAllocated(member.id, weekStart), 0
                          );
                          const actual = teamMembers.reduce((sum, member) => 
                            sum + getUserWeekActual(member.id, weekStart), 0
                          );
                          const capacity = teamMembers.length * 40;
                          return { allocated, actual, capacity };
                        });

                        return (
                          <div key={team.id} className="border-2 rounded-lg p-4" style={{ borderColor: team.color }}>
                            {/* Team Header */}
                            <div className="flex items-center justify-between mb-4 pb-4 border-b">
                              <div className="flex items-center gap-3">
                                <div 
                                  className="w-8 h-8 rounded-full border-4" 
                                  style={{ borderColor: team.outlineColor || team.color, borderStyle: 'solid' }}
                                />
                                <div style={{ fontFamily: 'Raleway, sans-serif' }}>
                                  <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400, lineHeight: '18px' }}>{team.name}</h3>
                                  <p className="text-sm text-slate-600" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{teamMembers.length} members • {teamMembers.length * 40}h/week capacity</p>
                                </div>
                              </div>

                              {/* Team Weekly Totals */}
                              <div className="flex gap-2">
                                {teamTotals.map((total, idx) => {
                                  const utilization = (total.allocated / total.capacity) * 100;
                                  const statusColor = utilization > 100 ? '#000000' : utilization > 90 ? '#7F7321' : '#666666';
                                  const statusWeight = utilization > 100 ? 400 : 300;
                                  return (
                                    <div key={idx} className="text-center min-w-[80px]" style={{ fontFamily: 'Raleway, sans-serif' }}>
                                      <div className="text-xs text-slate-500" style={{ fontWeight: 300, color: '#666666' }}>W{idx + 1}</div>
                                      <div className="text-sm" style={{ fontWeight: statusWeight, color: statusColor }}>
                                        {total.allocated}h / {total.capacity}h
                                      </div>
                                      <div className="text-xs text-slate-600" style={{ fontWeight: 300, color: '#666666' }}>
                                        {utilization.toFixed(0)}%
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Team Members Rows */}
                            <div className="overflow-x-auto">
                              <table className="w-full text-sm" style={{ fontFamily: 'Raleway, sans-serif' }}>
                                <thead style={{ fontFamily: 'Raleway, sans-serif' }}>
                                  <tr className="border-b" style={{ borderColor: '#e0e0e0' }}>
                                    <th className="text-left p-2 sticky left-0 bg-white z-10 min-w-[200px]" style={{ fontWeight: 400, fontSize: '13px' }}>Team Member</th>
                                    {weeks.map((weekStart, idx) => (
                                      <th key={weekStart} className="p-2 text-center min-w-[200px]">
                                        <div className="font-semibold" style={{ fontWeight: 400, fontSize: '13px', color: '#000000' }}>Week {idx + 1}</div>
                                        <div className="text-xs font-normal text-slate-600" style={{ fontWeight: 200, fontStyle: 'italic', color: '#666666', fontSize: '13px' }}>{formatWeek(weekStart)}</div>
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {teamMembers.map(user => {
                                    return (
                                      <tr key={user.id} className="border-b hover:bg-slate-50">
                                        {/* User Info Column */}
                                        <td className="p-2 sticky left-0 bg-white z-10">
                                          <div className="flex items-center gap-3">
                                            {/* BRIO User Circle: Ochre role fill + Team outline */}
                                            <div 
                                              className="w-8 h-8 rounded-full flex-shrink-0"
                                              style={{ 
                                                backgroundColor: brioColors.roles[user.jobRole] || '#D4C4A0',
                                                border: `4px solid ${team.outlineColor || team.color || brioColors.teams[0]}`,
                                                width: '32px',
                                                height: '32px'
                                              }}
                                              title={`${user.jobRole} - ${team.name}`}
                                            />
                                            <div style={{ fontFamily: 'Raleway, sans-serif' }}>
                                              <div className="font-semibold" style={{ fontWeight: 400 }}>{user.name}</div>
                                              <div className="text-xs text-slate-600" style={{ fontWeight: 300, fontStyle: 'italic', color: '#666666' }}>{user.jobRole} - L{user.jobLevel}</div>
                                            </div>
                                          </div>
                                        </td>

                                        {/* Week Columns */}
                                        {weeks.map(weekStart => {
                                          const allocated = getUserWeekAllocated(user.id, weekStart);
                                          const actual = getUserWeekActual(user.id, weekStart);
                                          const capacity = 40;
                                          const utilization = (allocated / capacity) * 100;
                                          
                                          const userAllocations = allocations.filter(a => 
                                            a.userId === user.id && a.weekStart === weekStart
                                          );

                                          return (
                                            <td 
                                              key={weekStart} 
                                              className="p-2 align-top"
                                              style={{
                                                backgroundColor: utilization > 100 ? brioColors.status.critical :
                                                                utilization >= 90 ? brioColors.status.warning :
                                                                brioColors.status.optimal
                                              }}
                                            >
                                              <div className="space-y-2">
                                                {/* Capacity Bar */}
                                                <div className="relative h-2 bg-slate-200 rounded-full overflow-hidden">
                                                  <div 
                                                    className={`absolute left-0 top-0 h-full ${
                                                      utilization > 100 ? 'bg-red-500' :
                                                      utilization > 90 ? 'bg-amber-500' :
                                                      'bg-green-500'
                                                    }`}
                                                    style={{ width: `${Math.min(utilization, 100)}%` }}
                                                  />
                                                </div>

                                                {/* Allocation Summary */}
                                                <div className="text-xs">
                                                  <div className={`font-semibold ${
                                                    utilization > 100 ? 'text-red-600' :
                                                    utilization > 90 ? 'text-amber-600' :
                                                    'text-green-600'
                                                  }`}>
                                                    {allocated}h / 40h ({utilization.toFixed(0)}%)
                                                  </div>
                                                  {actual > 0 && (
                                                    <div className="text-slate-600">Actual: {actual.toFixed(1)}h</div>
                                                  )}
                                                </div>

                                                {/* Project Allocations */}
                                                {userAllocations.map(alloc => {
                                                  const project = projects.find(p => p.id === alloc.projectId);
                                                  const actualHours = getActualHours(user.id, alloc.projectId, weekStart);
                                                  return (
                                                    <div key={alloc.id} className="border rounded p-2 bg-white group hover:border-blue-300 transition-all">
                                                      <div className="flex items-start justify-between mb-1">
                                                        <div 
                                                          className="flex items-center gap-1"
                                                          style={{ color: project?.color }}
                                                        >
                                                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: project?.color }} />
                                                          <span className="font-medium text-xs">{project?.name}</span>
                                                        </div>
                                                        {currentUser.role === 'admin' && (
                                                          <button
                                                            onClick={(e) => {
                                                              e.stopPropagation();
                                                              setForm({
                                                                editAllocId: alloc.id,
                                                                allocUserId: alloc.userId,
                                                                allocWeekStart: alloc.weekStart,
                                                                allocProjectId: alloc.projectId,
                                                                allocHours: alloc.allocatedHours,
                                                                allocNotes: alloc.notes
                                                              });
                                                              setModal('editAllocation');
                                                            }}
                                                            className="text-blue-600 hover:bg-blue-50 p-1 rounded"
                                                            title="Edit allocation"
                                                          >
                                                            <Edit2 className="w-3 h-3"/>
                                                          </button>
                                                        )}
                                                      </div>
                                                      <div className="text-xs text-slate-700">
                                                        Plan: {alloc.allocatedHours}h
                                                        {actualHours > 0 && (
                                                          <span className="ml-2 text-blue-600">
                                                            • Actual: {actualHours.toFixed(1)}h
                                                          </span>
                                                        )}
                                                      </div>
                                                      {alloc.notes && (
                                                        <div className="text-xs text-slate-500 mt-1 italic">
                                                          {alloc.notes}
                                                        </div>
                                                      )}
                                                    </div>
                                                  );
                                                })}

                                                {/* Add Allocation Button */}
                                                {currentUser.role === 'admin' && (
                                                  <button
                                                    onClick={() => {
                                                      setForm({
                                                        allocUserId: user.id,
                                                        allocWeekStart: weekStart
                                                      });
                                                      setModal('addAllocation');
                                                    }}
                                                    className="w-full py-1 text-xs border border-dashed border-slate-300 rounded hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50"
                                                  >
                                                    + Allocate
                                                  </button>
                                                )}
                                              </div>
                                            </td>
                                          );
                                        })}
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {visibleTeams.length === 0 && (
                      <div className="text-center py-12 text-slate-500">
                        <p className="mb-2">No teams available</p>
                        {currentUser.role === 'supervisor' && (
                          <p className="text-sm">You are not assigned as supervisor to any team. Contact an admin.</p>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* Project View */}
                {resourceView === 'project' && (
                  <>
                    {/* Project Selection Dropdown */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-slate-700 mb-2">Select Project:</label>
                          <select
                            value={selectedResourceProject || visibleProjects[0]?.id || ''}
                            onChange={(e) => setSelectedResourceProject(Number(e.target.value))}
                            className="w-full md:w-96 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            {visibleProjects.map(p => {
                              const client = clients.find(c => c.id === p.clientId);
                              return (
                                <option key={p.id} value={p.id}>
                                  {p.name} {client ? `- ${client.name}` : ''}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      </div>
                    </div>

                    {(() => {
                      const currentProjectId = selectedResourceProject || visibleProjects[0]?.id;
                      const project = visibleProjects.find(p => p.id === currentProjectId);
                      
                      if (!project) {
                        return (
                          <div className="text-center py-12 text-slate-500">
                            <p className="mb-2">No projects available</p>
                            {currentUser.role === 'supervisor' && (
                              <p className="text-sm">You are not assigned to supervise any projects. Contact an admin.</p>
                            )}
                          </div>
                        );
                      }

                      const client = clients.find(c => c.id === project.clientId);

                      // Get all users allocated to this project in the 5-week period
                      const projectAllocations = allocations.filter(a => a.projectId === project.id);
                      const allocatedUserIds = [...new Set(projectAllocations.map(a => a.userId))];
                      const allocatedUsers = users.filter(u => allocatedUserIds.includes(u.id)).sort((a, b) => {
                        const roleOrder = {'Director': 0, 'Partner': 1, 'Associate': 2, 'Senior Architect': 3, 'Project Architect': 4, 'Medior Architect': 5, 'Junior Architect': 6, 'Intern': 7, 'Support': 8};
                        return (roleOrder[a.jobRole] || 99) - (roleOrder[b.jobRole] || 99);
                      });

                      // Calculate project totals per week
                      const projectTotals = weeks.map(weekStart => {
                        const weekAllocs = allocations.filter(a => 
                          a.projectId === project.id && a.weekStart === weekStart
                        );
                        const allocated = weekAllocs.reduce((sum, a) => sum + a.allocatedHours, 0);
                        const actual = weekAllocs.reduce((sum, a) => {
                          const actualHours = getActualHours(a.userId, project.id, weekStart);
                          return sum + actualHours;
                        }, 0);
                        return { allocated, actual };
                      });

                      return (
                        <div className="border-2 rounded-lg p-4" style={{ borderColor: project.color }}>
                          {/* Project Header */}
                          <div className="flex items-center justify-between mb-4 pb-4 border-b">
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-8 h-8 rounded-full" 
                                style={{ backgroundColor: project.color }}
                              />
                              <div>
                                <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400, lineHeight: '18px' }}>{project.name}</h3>
                                <p className="text-sm text-slate-600">
                                  {client?.name} • {allocatedUsers.length} team {allocatedUsers.length === 1 ? 'member' : 'members'}
                                </p>
                              </div>
                            </div>

                            {/* Project Weekly Totals */}
                            <div className="flex gap-2">
                              {projectTotals.map((total, idx) => (
                                <div key={idx} className="text-center min-w-[80px]">
                                  <div className="text-xs text-slate-500">W{idx + 1}</div>
                                  <div className="text-sm font-semibold text-blue-600">
                                    Plan: {total.allocated}h
                                  </div>
                                  <div className="text-sm font-semibold text-green-600">
                                    Actual: {total.actual.toFixed(1)}h
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {allocatedUsers.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                              <p>No team members allocated to this project yet.</p>
                              <button
                                onClick={() => setModal('addAllocation')}
                                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                              >
                                Add Allocation
                              </button>
                            </div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="border-b">
                                    <th className="text-left p-2 sticky left-0 bg-white z-10 min-w-[200px]">Team Member</th>
                                    {weeks.map((weekStart, idx) => (
                                      <th key={weekStart} className="p-2 text-center min-w-[200px]">
                                        <div className="font-semibold">Week {idx + 1}</div>
                                        <div className="text-xs font-normal text-slate-600">{formatWeek(weekStart)}</div>
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {allocatedUsers.map(user => {
                                    const userTeam = teams.find(t => t.id === user.teamId);
                                    
                                    return (
                                      <tr key={user.id} className="border-b hover:bg-slate-50">
                                        {/* User Info Column */}
                                        <td className="p-2 sticky left-0 bg-white z-10">
                                          <div className="flex items-center gap-3">
                                            {/* BRIO User Circle */}
                                            <div 
                                              className="w-8 h-8 rounded-full flex-shrink-0"
                                              style={{ 
                                                backgroundColor: brioColors.roles[user.jobRole] || '#D4C4A0',
                                                border: `4px solid ${userTeam?.outlineColor || userTeam?.color || brioColors.teams[0]}`
                                              }}
                                              title={`${user.jobRole} - ${userTeam?.name || 'No Team'}`}
                                            />
                                            <div style={{ fontFamily: 'Raleway, sans-serif' }}>
                                              <div className="font-semibold" style={{ fontWeight: 300, fontSize: '13px' }}>{user.name}</div>
                                              <div className="text-xs text-slate-600">{user.jobRole} - L{user.jobLevel}</div>
                                              {userTeam && <div className="text-xs text-slate-500">{userTeam.name}</div>}
                                            </div>
                                          </div>
                                        </td>

                                        {/* Week Columns */}
                                        {weeks.map(weekStart => {
                                          const allocation = allocations.find(a => 
                                            a.userId === user.id && 
                                            a.projectId === project.id && 
                                            a.weekStart === weekStart
                                          );
                                          
                                          const allocated = allocation?.allocatedHours || 0;
                                          const actual = getActualHours(user.id, project.id, weekStart);
                                          
                                          // Calculate user's total allocation for this week (all projects)
                                          const totalAllocated = getUserWeekAllocated(user.id, weekStart);
                                          const capacity = 40;
                                          const utilization = (totalAllocated / capacity) * 100;

                                          return (
                                            <td 
                                              key={weekStart} 
                                              className="p-2 align-top"
                                              style={{
                                                backgroundColor: utilization > 100 ? brioColors.status.critical :
                                                                utilization >= 90 ? brioColors.status.warning :
                                                                brioColors.status.optimal
                                              }}
                                            >
                                              <div className="space-y-2">
                                                {/* User's Total Capacity Bar (all projects) */}
                                                <div className="relative h-2 bg-slate-200 rounded-full overflow-hidden">
                                                  <div 
                                                    className={`absolute left-0 top-0 h-full ${
                                                      utilization > 100 ? 'bg-red-500' :
                                                      utilization > 90 ? 'bg-amber-500' :
                                                      'bg-green-500'
                                                    }`}
                                                    style={{ width: `${Math.min(utilization, 100)}%` }}
                                                    title={`Total workload: ${totalAllocated}h / 40h`}
                                                  />
                                                </div>

                                                {/* Total Allocation Summary */}
                                                <div className="text-xs mb-1">
                                                  <div className={`font-semibold ${
                                                    utilization > 100 ? 'text-red-600' :
                                                    utilization > 90 ? 'text-amber-600' :
                                                    'text-green-600'
                                                  }`}>
                                                    {totalAllocated}h / 40h ({utilization.toFixed(0)}%)
                                                  </div>
                                                </div>

                                                {allocation ? (
                                                  <>
                                                    {/* This Project's Allocation Card */}
                                                    <div 
                                                      className="border-2 rounded-lg p-2 bg-white hover:shadow-md transition-all"
                                                      style={{ 
                                                        borderColor: project.color,
                                                        backgroundColor: `${project.color}10`
                                                      }}
                                                    >
                                                      <div className="flex items-start justify-between mb-1">
                                                        <div 
                                                          className="flex items-center gap-1"
                                                          style={{ color: project.color }}
                                                        >
                                                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: project.color }} />
                                                          <span className="font-medium text-xs">{project.name}</span>
                                                        </div>
                                                        {(currentUser.role === 'admin' || canManageProject(project.id)) && (
                                                          <button
                                                            onClick={(e) => {
                                                              e.stopPropagation();
                                                              setForm({
                                                                editAllocId: allocation.id,
                                                                allocUserId: allocation.userId,
                                                                allocWeekStart: allocation.weekStart,
                                                                allocProjectId: allocation.projectId,
                                                                allocHours: allocation.allocatedHours,
                                                                allocNotes: allocation.notes
                                                              });
                                                              setModal('editAllocation');
                                                            }}
                                                            className="text-blue-600 hover:bg-blue-50 p-1 rounded"
                                                            title="Edit allocation"
                                                          >
                                                            <Edit2 className="w-3 h-3"/>
                                                          </button>
                                                        )}
                                                      </div>
                                                      
                                                      <div className="text-xs text-slate-700">
                                                        <div className="font-bold text-sm mb-1" style={{ color: project.color }}>
                                                          Plan: {allocated}h
                                                        </div>
                                                        {actual > 0 && (
                                                          <div className="text-green-600 font-semibold">
                                                            Actual: {actual.toFixed(1)}h
                                                          </div>
                                                        )}
                                                      </div>

                                                      {/* Variance indicator */}
                                                      {actual > 0 && (
                                                        <div className="text-xs mt-1">
                                                          <span className={
                                                            actual > allocated ? 'text-red-600 font-semibold' : 
                                                            actual === allocated ? 'text-green-600 font-semibold' : 
                                                            'text-amber-600 font-semibold'
                                                          }>
                                                            {actual > allocated ? '↑ Over: ' : actual < allocated ? '↓ Under: ' : '✓ On target'} 
                                                            {actual !== allocated && `${Math.abs(actual - allocated).toFixed(1)}h`}
                                                          </span>
                                                        </div>
                                                      )}

                                                      {allocation.notes && (
                                                        <div className="text-xs text-slate-500 mt-2 pt-2 border-t italic">
                                                          {allocation.notes}
                                                        </div>
                                                      )}
                                                    </div>
                                                  </>
                                                ) : (
                                                  <>
                                                    {/* Empty state - show + Allocate button */}
                                                    {(currentUser.role === 'admin' || canManageProject(project.id)) && (
                                                      <button
                                                        onClick={() => {
                                                          setForm({
                                                            allocUserId: user.id,
                                                            allocProjectId: project.id,
                                                            allocWeekStart: weekStart
                                                          });
                                                          setModal('addAllocation');
                                                        }}
                                                        className="w-full py-2 text-xs border-2 border-dashed rounded-lg hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all"
                                                        style={{ borderColor: `${project.color}40` }}
                                                      >
                                                        + Add to {project.name}
                                                      </button>
                                                    )}
                                                  </>
                                                )}

                                                {/* Show other projects this user is working on this week */}
                                                {(() => {
                                                  const otherAllocs = allocations.filter(a => 
                                                    a.userId === user.id && 
                                                    a.weekStart === weekStart && 
                                                    a.projectId !== project.id
                                                  );
                                                  
                                                  if (otherAllocs.length > 0) {
                                                    return (
                                                      <div className="mt-2 pt-2 border-t border-slate-200">
                                                        <div className="text-xs text-slate-500 font-medium mb-1">
                                                          Other projects:
                                                        </div>
                                                        <div className="space-y-1">
                                                          {otherAllocs.map(otherAlloc => {
                                                            const otherProject = projects.find(p => p.id === otherAlloc.projectId);
                                                            const otherActual = getActualHours(user.id, otherAlloc.projectId, weekStart);
                                                            return (
                                                              <div key={otherAlloc.id} className="text-xs flex items-center justify-between p-1 bg-slate-50 rounded">
                                                                <div className="flex items-center gap-1">
                                                                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: otherProject?.color }} />
                                                                  <span className="text-slate-700">{otherProject?.name}</span>
                                                                </div>
                                                                <div className="text-slate-600">
                                                                  {otherAlloc.allocatedHours}h
                                                                  {otherActual > 0 && (
                                                                    <span className="text-green-600 ml-1">
                                                                      ({otherActual.toFixed(1)}h)
                                                                    </span>
                                                                  )}
                                                                </div>
                                                              </div>
                                                            );
                                                          })}
                                                        </div>
                                                      </div>
                                                    );
                                                  }
                                                  return null;
                                                })()}
                                              </div>
                                            </td>
                                          );
                                        })}
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {/* Add Allocation Button for admins/supervisors */}
                          {(currentUser.role === 'admin' || canManageProject(project.id)) && allocatedUsers.length > 0 && (
                            <div className="mt-4">
                              <button
                                onClick={() => {
                                  setForm({ allocProjectId: project.id });
                                  setModal('addAllocation');
                                }}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                              >
                                <Plus className="w-4 h-4" />
                                Add Team Member to Project
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </>
                )}
              </>
            );
          })()}
        </div>
      </div>
    )}


        {/* ACCOUNTING PAGE - Project & Office Profitability System */}
        {view === 'accounting' && currentUser.role === 'admin' && (
          <div className="space-y-6" style={{ fontFamily: 'Raleway, sans-serif' }}>
            
            {/* Header */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold mb-2" style={{ fontSize: '15px', fontWeight: 400 }}>
                Accounting & Financial Inputs
              </h2>
              <p className="text-sm" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                Project expenses, office overheads, and employee contracted hours
              </p>
            </div>

            {/* Project Expenses */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>Project-Specific Expenses</h3>
                  <p className="text-xs mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                    Consultants, travel, materials, and other project costs
                  </p>
                </div>
                <div className="flex gap-2">
                  <label 
                    className="px-4 py-2 rounded-lg flex items-center gap-2 cursor-pointer transition-all"
                    style={{
                      background: '#666666',
                      color: '#ffffff',
                      fontSize: '13px',
                      fontWeight: 400
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#444444'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#666666'}
                  >
                    <Upload className="w-4 h-4"/>Import CSV
                    <input 
                      type="file" 
                      accept=".csv" 
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (!file) return;
                        
                        const reader = new FileReader();
                        reader.onload = (evt) => {
                          try {
                            const text = evt.target.result;
                            const lines = text.split('\n').filter(line => line.trim());
                            
                            if (lines.length < 2) {
                              alert('CSV file is empty or has no data rows');
                              return;
                            }
                            
                            const imported = [];
                            const errors = [];
                            
                            // Skip header, process data rows
                            for (let i = 1; i < lines.length; i++) {
                              try {
                                const fields = lines[i].split(',').map(f => f.replace(/^"|"$/g, '').trim());
                                const [projectName, category, description, amount, date, status] = fields;
                                
                                if (!projectName || !category || !description || !amount) {
                                  errors.push(`Line ${i + 1}: Missing required fields`);
                                  continue;
                                }
                                
                                // Find project
                                const project = projects.find(p => p.name.toLowerCase() === projectName.toLowerCase());
                                if (!project) {
                                  errors.push(`Line ${i + 1}: Project "${projectName}" not found`);
                                  continue;
                                }
                                
                                imported.push({
                                  id: Date.now() + Math.random(),
                                  projectId: project.id,
                                  category: category,
                                  description: description,
                                  amount: parseFloat(amount) || 0,
                                  date: date || new Date().toISOString().split('T')[0],
                                  status: status?.toLowerCase() || 'planned'
                                });
                              } catch (err) {
                                errors.push(`Line ${i + 1}: ${err.message}`);
                              }
                            }
                            
                            if (imported.length > 0) {
                              setProjectExpenses([...projectExpenses, ...imported]);
                            }
                            
                            let message = `Import complete!\n✓ Imported: ${imported.length} expenses\n`;
                            if (errors.length > 0) {
                              message += `⚠ Errors: ${errors.length}\n${errors.slice(0, 5).join('\n')}`;
                            }
                            alert(message);
                            e.target.value = '';
                          } catch (error) {
                            alert(`Error importing CSV: ${error.message}`);
                          }
                        };
                        reader.readAsText(file);
                      }}
                    />
                  </label>
                  <button 
                    onClick={() => {
                      // Export CSV template
                      const headers = ['Project', 'Category', 'Description', 'Amount', 'Date', 'Status'];
                      const sample = ['Website', 'Consultants', 'Structural engineer', '50000', '2025-12-15', 'planned'];
                      const csv = [headers.join(','), sample.join(',')].join('\n');
                      const blob = new Blob([csv], {type:'text/csv'});
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'project-expenses-template.csv';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
                    style={{
                      background: '#9F902A',
                      color: '#ffffff',
                      fontSize: '13px',
                      fontWeight: 400
                    }}
                    onMouseEnter={(e) => e.target.style.background = '#7F7321'}
                    onMouseLeave={(e) => e.target.style.background = '#9F902A'}
                  >
                    <Download className="w-4 h-4"/>Template
                  </button>
                </div>
              </div>

              {/* Inline Table for Adding/Editing Expenses */}
              <div className="overflow-x-auto">
                <table className="w-full" style={{ fontSize: '13px', fontFamily: 'Raleway, sans-serif' }}>
                  <thead>
                    <tr className="border-b" style={{ borderColor: '#e0e0e0' }}>
                      <th className="text-left p-2" style={{ fontWeight: 400 }}>Project</th>
                      <th className="text-left p-2" style={{ fontWeight: 400 }}>Category</th>
                      <th className="text-left p-2" style={{ fontWeight: 400 }}>Description</th>
                      <th className="text-right p-2" style={{ fontWeight: 400 }}>Amount (₹)</th>
                      <th className="text-center p-2" style={{ fontWeight: 400 }}>Date</th>
                      <th className="text-center p-2" style={{ fontWeight: 400 }}>Status</th>
                      <th className="text-center p-2" style={{ fontWeight: 400 }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Existing expenses */}
                    {projectExpenses.map(exp => {
                      const project = projects.find(p => p.id === exp.projectId);
                      return (
                        <tr key={exp.id} className="border-b hover:bg-slate-50" style={{ borderColor: '#e0e0e0' }}>
                          <td className="p-2" style={{ fontWeight: 300 }}>{project?.name}</td>
                          <td className="p-2" style={{ fontWeight: 300 }}>{exp.category}</td>
                          <td className="p-2" style={{ fontWeight: 300 }}>{exp.description}</td>
                          <td className="p-2 text-right" style={{ fontWeight: 400 }}>{fmtCurr(exp.amount)}</td>
                          <td className="p-2 text-center" style={{ fontWeight: 300 }}>{exp.date}</td>
                          <td className="p-2 text-center">
                            <span className={`px-2 py-1 rounded text-xs ${
                              exp.status === 'paid' ? 'bg-green-100 text-green-700' :
                              exp.status === 'invoiced' ? 'bg-blue-100 text-blue-700' :
                              exp.status === 'committed' ? 'bg-orange-100 text-orange-700' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {exp.status}
                            </span>
                          </td>
                          <td className="p-2 text-center">
                            <button
                              onClick={() => {
                                setProjectExpenses(projectExpenses.filter(e => e.id !== exp.id));
                              }}
                              className="text-slate-400 hover:text-red-600"
                              title="Delete expense"
                            >
                              <Trash2 className="w-4 h-4"/>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    
                    {/* Add new row */}
                    <tr className="border-b bg-blue-50" style={{ borderColor: '#e0e0e0' }}>
                      <td className="p-2">
                        <select 
                          value={form.newExpenseProject || ''}
                          onChange={(e) => setForm({...form, newExpenseProject: e.target.value})}
                          className="w-full px-2 py-1 border rounded text-xs"
                        >
                          <option value="">Select...</option>
                          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                      </td>
                      <td className="p-2">
                        <select 
                          value={form.newExpenseCategory || ''}
                          onChange={(e) => setForm({...form, newExpenseCategory: e.target.value})}
                          className="w-full px-2 py-1 border rounded text-xs"
                        >
                          <option value="">Select...</option>
                          <option value="Consultants">Consultants</option>
                          <option value="Travel">Travel</option>
                          <option value="Materials">Materials</option>
                          <option value="Miscellaneous">Miscellaneous</option>
                        </select>
                      </td>
                      <td className="p-2">
                        <input 
                          type="text"
                          value={form.newExpenseDesc || ''}
                          onChange={(e) => setForm({...form, newExpenseDesc: e.target.value})}
                          placeholder="Description"
                          className="w-full px-2 py-1 border rounded text-xs"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="number"
                          value={form.newExpenseAmount || ''}
                          onChange={(e) => setForm({...form, newExpenseAmount: e.target.value})}
                          placeholder="0"
                          className="w-full px-2 py-1 border rounded text-xs text-right"
                        />
                      </td>
                      <td className="p-2">
                        <input 
                          type="date"
                          value={form.newExpenseDate || new Date().toISOString().split('T')[0]}
                          onChange={(e) => setForm({...form, newExpenseDate: e.target.value})}
                          className="w-full px-2 py-1 border rounded text-xs"
                        />
                      </td>
                      <td className="p-2">
                        <select 
                          value={form.newExpenseStatus || 'planned'}
                          onChange={(e) => setForm({...form, newExpenseStatus: e.target.value})}
                          className="w-full px-2 py-1 border rounded text-xs"
                        >
                          <option value="planned">Planned</option>
                          <option value="committed">Committed</option>
                          <option value="invoiced">Invoiced</option>
                          <option value="paid">Paid</option>
                        </select>
                      </td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => {
                            if (!form.newExpenseProject || !form.newExpenseCategory || !form.newExpenseDesc || !form.newExpenseAmount) {
                              alert('Please fill all fields');
                              return;
                            }
                            
                            setProjectExpenses([...projectExpenses, {
                              id: Date.now(),
                              projectId: parseInt(form.newExpenseProject),
                              category: form.newExpenseCategory,
                              description: form.newExpenseDesc,
                              amount: parseFloat(form.newExpenseAmount),
                              date: form.newExpenseDate || new Date().toISOString().split('T')[0],
                              status: form.newExpenseStatus || 'planned'
                            }]);
                            
                            // Clear form
                            setForm({
                              ...form,
                              newExpenseProject: '',
                              newExpenseCategory: '',
                              newExpenseDesc: '',
                              newExpenseAmount: '',
                              newExpenseDate: '',
                              newExpenseStatus: 'planned'
                            });
                          }}
                          className="px-3 py-1 rounded transition-all text-xs"
                          style={{
                            background: '#9F902A',
                            color: '#ffffff',
                            fontWeight: 400
                          }}
                          onMouseEnter={(e) => e.target.style.background = '#7F7321'}
                          onMouseLeave={(e) => e.target.style.background = '#9F902A'}
                        >
                          Add
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              {projectExpenses.length === 0 && (
                <div className="text-center py-8" style={{ color: '#666666', fontSize: '13px', fontWeight: 200, fontStyle: 'italic' }}>
                  No project expenses yet. Use the table above to add expenses or import from CSV.
                </div>
              )}
            </div>

            {/* Office Overheads */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>General Office Overheads (Yearly)</h3>
                  <p className="text-xs mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                    Annual office expenses by category (structured for future monthly breakdown)
                  </p>
                </div>
                <div className="flex gap-2">
                  <select 
                    value={form.overheadYear || new Date().getFullYear()}
                    onChange={(e) => setForm({...form, overheadYear: parseInt(e.target.value)})}
                    className="px-3 py-2 border rounded-lg"
                    style={{ fontSize: '13px' }}
                  >
                    {[2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027].map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>

              {(() => {
                const currentYear = form.overheadYear || new Date().getFullYear();
                const yearOverheads = officeOverheads.filter(o => o.year === currentYear);
                const totalOverheads = yearOverheads.reduce((sum, o) => sum + (o.amount || 0), 0);

                return (
                  <div>
                    <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex justify-between items-center">
                        <span style={{ fontSize: '13px', fontWeight: 300 }}>Total for {currentYear}</span>
                        <span style={{ fontSize: '18px', fontWeight: 400 }}>{fmtCurr(totalOverheads)}</span>
                      </div>
                    </div>

                    {/* Inline Table for Adding/Editing Overheads */}
                    <div className="overflow-x-auto">
                      <table className="w-full" style={{ fontSize: '13px', fontFamily: 'Raleway, sans-serif' }}>
                        <thead>
                          <tr className="border-b" style={{ borderColor: '#e0e0e0' }}>
                            <th className="text-left p-2" style={{ fontWeight: 400 }}>Category</th>
                            <th className="text-left p-2" style={{ fontWeight: 400 }}>Subcategory</th>
                            <th className="text-right p-2" style={{ fontWeight: 400 }}>Amount (₹/year)</th>
                            <th className="text-center p-2" style={{ fontWeight: 400 }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* Group by category */}
                          {['Premises', 'Energy & Utilities', 'Office Operations', 'Equipment & IT', 'HR', 'Professional', 'Marketing', 'Finance'].map(category => {
                            const catOverheads = yearOverheads.filter(o => o.category === category);
                            
                            return (
                              <React.Fragment key={category}>
                                {catOverheads.map((oh, idx) => (
                                  <tr key={oh.id} className="border-b hover:bg-slate-50" style={{ borderColor: '#e0e0e0' }}>
                                    {idx === 0 && (
                                      <td 
                                        className="p-2 font-medium" 
                                        rowSpan={catOverheads.length}
                                        style={{ fontWeight: 400, verticalAlign: 'top', backgroundColor: '#fafafa' }}
                                      >
                                        {category}
                                      </td>
                                    )}
                                    <td className="p-2" style={{ fontWeight: 300 }}>{oh.subcategory}</td>
                                    <td className="p-2 text-right" style={{ fontWeight: 400 }}>{fmtCurr(oh.amount)}</td>
                                    <td className="p-2 text-center">
                                      <button
                                        onClick={() => {
                                          setOfficeOverheads(officeOverheads.filter(o => o.id !== oh.id));
                                        }}
                                        className="text-slate-400 hover:text-red-600"
                                        title="Delete overhead"
                                      >
                                        <Trash2 className="w-4 h-4"/>
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </React.Fragment>
                            );
                          })}
                          
                          {/* Add new row */}
                          <tr className="border-b bg-blue-50" style={{ borderColor: '#e0e0e0' }}>
                            <td className="p-2">
                              <select 
                                value={form.newOverheadCategory || ''}
                                onChange={(e) => setForm({...form, newOverheadCategory: e.target.value})}
                                className="w-full px-2 py-1 border rounded text-xs"
                              >
                                <option value="">Select...</option>
                                <option value="Premises">Premises</option>
                                <option value="Energy & Utilities">Energy & Utilities</option>
                                <option value="Office Operations">Office Operations</option>
                                <option value="Equipment & IT">Equipment & IT</option>
                                <option value="HR">HR</option>
                                <option value="Professional">Professional</option>
                                <option value="Marketing">Marketing</option>
                                <option value="Finance">Finance</option>
                              </select>
                            </td>
                            <td className="p-2">
                              <input 
                                type="text"
                                value={form.newOverheadSubcat || ''}
                                onChange={(e) => setForm({...form, newOverheadSubcat: e.target.value})}
                                placeholder="e.g., Rent, Electricity"
                                className="w-full px-2 py-1 border rounded text-xs"
                              />
                            </td>
                            <td className="p-2">
                              <input 
                                type="number"
                                value={form.newOverheadAmount || ''}
                                onChange={(e) => setForm({...form, newOverheadAmount: e.target.value})}
                                placeholder="0"
                                className="w-full px-2 py-1 border rounded text-xs text-right"
                              />
                            </td>
                            <td className="p-2 text-center">
                              <button
                                onClick={() => {
                                  if (!form.newOverheadCategory || !form.newOverheadSubcat || !form.newOverheadAmount) {
                                    alert('Please fill all fields');
                                    return;
                                  }
                                  
                                  setOfficeOverheads([...officeOverheads, {
                                    id: Date.now(),
                                    year: currentYear,
                                    category: form.newOverheadCategory,
                                    subcategory: form.newOverheadSubcat,
                                    amount: parseFloat(form.newOverheadAmount)
                                  }]);
                                  
                                  // Clear form
                                  setForm({
                                    ...form,
                                    newOverheadCategory: '',
                                    newOverheadSubcat: '',
                                    newOverheadAmount: ''
                                  });
                                }}
                                className="px-3 py-1 rounded transition-all text-xs"
                                style={{
                                  background: '#9F902A',
                                  color: '#ffffff',
                                  fontWeight: 400
                                }}
                                onMouseEnter={(e) => e.target.style.background = '#7F7321'}
                                onMouseLeave={(e) => e.target.style.background = '#9F902A'}
                              >
                                Add
                              </button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {yearOverheads.length === 0 && (
                      <div className="text-center py-8" style={{ color: '#666666', fontSize: '13px', fontWeight: 200, fontStyle: 'italic' }}>
                        No overheads recorded for {currentYear}. Use the table above to add yearly expenses.
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Project Planning & Estimates */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="mb-4">
                <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>Project Planning & Estimates</h3>
                <p className="text-xs mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                  Set planned hours and budgets for cost variance tracking
                </p>
              </div>

              <div className="space-y-2">
                {projects.map(project => {
                  const client = clients.find(c => c.id === project.clientId);
                  return (
                    <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg" style={{ borderColor: '#e0e0e0', fontSize: '13px' }}>
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
                        <div>
                          <div style={{ fontWeight: 400 }}>{project.name}</div>
                          <div style={{ fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{client?.name}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div>
                          <label className="block mb-1" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                            Planned Hours
                          </label>
                          <input
                            type="number"
                            value={project.plannedHours || ''}
                            onChange={(e) => {
                              setProjects(projects.map(p => 
                                p.id === project.id 
                                  ? { ...p, plannedHours: parseFloat(e.target.value) || 0 }
                                  : p
                              ));
                            }}
                            placeholder="0"
                            className="w-24 px-2 py-1 border rounded"
                            style={{ fontSize: '13px' }}
                          />
                        </div>
                        
                        <div>
                          <label className="block mb-1" style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                            Budget (₹)
                          </label>
                          <input
                            type="number"
                            value={project.budget || ''}
                            onChange={(e) => {
                              setProjects(projects.map(p => 
                                p.id === project.id 
                                  ? { ...p, budget: parseFloat(e.target.value) || 0 }
                                  : p
                              ));
                            }}
                            placeholder="0"
                            className="w-32 px-2 py-1 border rounded"
                            style={{ fontSize: '13px' }}
                          />
                        </div>
                        
                        {(() => {
                          const actualHours = timeEntries
                            .filter(e => e.projectId === project.id)
                            .reduce((sum, e) => sum + (e.duration / 3600), 0);
                          const variance = actualHours - (project.plannedHours || 0);
                          
                          return (
                            <div className="text-right min-w-[100px]">
                              <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                                Actual Hours
                              </div>
                              <div style={{ fontWeight: 400 }}>
                                {actualHours.toFixed(1)}h
                              </div>
                              {project.plannedHours > 0 && (
                                <div style={{ 
                                  fontSize: '13px', 
                                  fontWeight: 300,
                                  color: variance > 0 ? '#7F7321' : '#9F902A'
                                }}>
                                  {variance > 0 ? '+' : ''}{variance.toFixed(1)}h
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Salary Markup Factor */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="mb-4">
                <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>Salary Markup Factor (Yearly)</h3>
                <p className="text-xs mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                  Universal multiplier applied to all salaries for billing rate calculation
                </p>
              </div>

              {(() => {
                const currentYear = form.overheadYear || new Date().getFullYear();
                const totalFixedSalaries = users.reduce((sum, user) => sum + (user.costRate * 12), 0);
                const totalOverheads = officeOverheads
                  .filter(o => o.year === currentYear)
                  .reduce((sum, o) => sum + (o.amount || 0), 0);
                const targetRevenue = totalFixedSalaries + totalOverheads;
                const essentialProfit = targetRevenue * ((settings.essentialProfitPercentage || 20) / 100);
                const salaryMarkupFactor = totalFixedSalaries > 0 
                  ? (totalFixedSalaries + totalOverheads + essentialProfit) / totalFixedSalaries 
                  : 1;

                return (
                  <div className="space-y-4">
                    {/* Formula Display */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="mb-3">
                        <div style={{ fontSize: '13px', fontWeight: 400, marginBottom: '8px' }}>Formula:</div>
                        <div style={{ fontSize: '13px', fontWeight: 300, fontFamily: 'monospace', color: '#000000' }}>
                          Salary Markup Factor = (Total Fixed Salaries + Total Overheads + Essential Profit) / Total Fixed Salaries
                        </div>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', fontStyle: 'italic' }}>
                        Salary markup expresses how much revenue we need per euro of salary to cover overheads and achieve essential profit — it does not correct inefficiency or overtime.
                      </div>
                    </div>

                    {/* Calculation Breakdown */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 border rounded-lg" style={{ borderColor: '#e0e0e0' }}>
                        <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                          Year
                        </div>
                        <div style={{ fontSize: '18px', fontWeight: 400 }}>{currentYear}</div>
                      </div>

                      <div className="p-4 border rounded-lg" style={{ borderColor: '#e0e0e0' }}>
                        <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                          Essential Profit Target
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={settings.essentialProfitPercentage || 20}
                            onChange={(e) => setSettings({...settings, essentialProfitPercentage: parseFloat(e.target.value) || 20})}
                            className="w-20 px-2 py-1 border rounded"
                            style={{ fontSize: '18px', fontWeight: 400 }}
                            step="0.5"
                            min="0"
                            max="100"
                          />
                          <span style={{ fontSize: '18px', fontWeight: 400 }}>%</span>
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666', marginTop: '4px' }}>
                          Editable
                        </div>
                      </div>

                      <div className="p-4 border rounded-lg" style={{ borderColor: '#e0e0e0' }}>
                        <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                          Total Fixed Salaries (Annual)
                        </div>
                        <div style={{ fontSize: '18px', fontWeight: 400 }}>{fmtCurr(totalFixedSalaries)}</div>
                      </div>

                      <div className="p-4 border rounded-lg" style={{ borderColor: '#e0e0e0' }}>
                        <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                          Total Overheads (Annual)
                        </div>
                        <div style={{ fontSize: '18px', fontWeight: 400 }}>{fmtCurr(totalOverheads)}</div>
                      </div>

                      <div className="p-4 border rounded-lg" style={{ borderColor: '#e0e0e0' }}>
                        <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                          Essential Profit
                        </div>
                        <div style={{ fontSize: '18px', fontWeight: 400 }}>{fmtCurr(essentialProfit)}</div>
                        <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666', marginTop: '4px' }}>
                          {(settings.essentialProfitPercentage || 20)}% of ({fmtCurr(totalFixedSalaries)} + {fmtCurr(totalOverheads)})
                        </div>
                      </div>

                      <div className="p-4 border rounded-lg" style={{ borderColor: '#e0e0e0', backgroundColor: '#f8f9fa' }}>
                        <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                          Calculated Salary Markup Factor
                        </div>
                        <div style={{ fontSize: '20px', fontWeight: 400, color: '#666666' }}>
                          {salaryMarkupFactor.toFixed(3)}×
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666', marginTop: '4px' }}>
                          Based on formula (reference only)
                        </div>
                      </div>

                      <div className="p-4 border rounded-lg" style={{ borderColor: '#9F902A', borderWidth: '2px', backgroundColor: '#FFFBF0' }}>
                        <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                          Manual Salary Markup Factor
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={settings.manualSalaryMarkup?.[currentYear] || ''}
                            onChange={(e) => {
                              const value = parseFloat(e.target.value);
                              setSettings({
                                ...settings,
                                manualSalaryMarkup: {
                                  ...(settings.manualSalaryMarkup || {}),
                                  [currentYear]: value || 0
                                }
                              });
                            }}
                            placeholder={salaryMarkupFactor.toFixed(3)}
                            className="w-24 px-2 py-1 border rounded"
                            style={{ fontSize: '20px', fontWeight: 400 }}
                            step="0.001"
                            min="1"
                          />
                          <span style={{ fontSize: '20px', fontWeight: 400, color: '#9F902A' }}>×</span>
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666', marginTop: '4px' }}>
                          {settings.manualSalaryMarkup?.[currentYear] ? 
                            `Overriding calculated (${salaryMarkupFactor.toFixed(3)}×)` : 
                            'Not set - using calculated value'
                          }
                        </div>
                      </div>
                    </div>

                    {/* Active Markup Display */}
                    <div className="p-4 border-2 rounded-lg" style={{ borderColor: '#9F902A', backgroundColor: '#FFFEF7' }}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                            Active Markup for {currentYear} (used in calculations)
                          </div>
                          <div style={{ fontSize: '28px', fontWeight: 400, color: '#9F902A', marginTop: '4px' }}>
                            {getEffectiveSalaryMarkup(currentYear).toFixed(3)}×
                          </div>
                        </div>
                        {settings.manualSalaryMarkup?.[currentYear] && (
                          <button
                            onClick={() => {
                              const newManual = {...(settings.manualSalaryMarkup || {})};
                              delete newManual[currentYear];
                              setSettings({...settings, manualSalaryMarkup: newManual});
                            }}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
                            style={{ fontSize: '13px', fontWeight: 300 }}
                          >
                            Clear Manual Override
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Usage Instructions */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div style={{ fontSize: '13px', fontWeight: 400, marginBottom: '8px' }}>
                        📝 How to use:
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 300, color: '#000000' }}>
                        <ul className="list-disc list-inside space-y-1">
                          <li><strong>Beginning of year:</strong> Enter projected manual markup based on budget forecasts</li>
                          <li><strong>During year:</strong> Adjust manual markup as needed when plans change</li>
                          <li><strong>Year-end closing:</strong> Review calculated markup and either keep manual or clear to use calculated</li>
                          <li><strong>No manual entry:</strong> System automatically uses calculated markup from formula</li>
                        </ul>
                      </div>
                    </div>

                    {/* Remove old single markup box */}
                    <div className="grid grid-cols-2 gap-4" style={{ display: 'none' }}>
                      <div className="p-4 border rounded-lg" style={{ borderColor: '#9F902A', borderWidth: '2px', backgroundColor: '#FFFBF0' }}>
                        <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666', marginBottom: '4px' }}>
                          Salary Markup Factor
                        </div>
                        <div style={{ fontSize: '24px', fontWeight: 400, color: '#9F902A' }}>
                          {salaryMarkupFactor.toFixed(3)}×
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666', marginTop: '4px' }}>
                          Applied to salaries for internal cost
                        </div>
                      </div>
                    </div>

                    {/* What This Means */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div style={{ fontSize: '13px', fontWeight: 400, marginBottom: '8px' }}>
                        💡 What the active markup ({getEffectiveSalaryMarkup(currentYear).toFixed(3)}×) means:
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 300, color: '#000000' }}>
                        For every ₹1 of salary cost, we need to generate ₹{getEffectiveSalaryMarkup(currentYear).toFixed(2)} in internal cost to cover:
                        <ul className="list-disc list-inside mt-2 space-y-1">
                          <li>The salary itself (₹1.00)</li>
                          <li>Office overheads (₹{(totalOverheads/totalFixedSalaries).toFixed(2)} per ₹1 salary)</li>
                          <li>Target profit margin ({settings.essentialProfitPercentage || 20}%)</li>
                        </ul>
                        {settings.manualSalaryMarkup?.[currentYear] && (
                          <div className="mt-2 text-orange-700 font-medium">
                            ⚠️ Currently using manual override. Clear it to use calculated value.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Distinction Notice */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div style={{ fontSize: '13px', fontWeight: 400, marginBottom: '8px' }}>
                        📋 Important Distinction:
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 300, color: '#000000' }}>
                        <strong>Internal Cost Rate:</strong> Monthly Salary × Salary Markup Factor ÷ 176 hours (for internal profitability tracking)<br/>
                        <strong>Client Billing Rate:</strong> Independent of internal costs — set based on market rates, client value, and competitive positioning (for client invoicing)
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Employee Contracted Hours */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="mb-4">
                <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>Employee Contracted Hours</h3>
                <p className="text-xs mt-1" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                  Monthly salary cost and contracted hours for variance calculations
                </p>
              </div>

              <div className="space-y-2">
                {users.map(user => {
                  const currentYear = new Date().getFullYear();
                  const internalCost = getInternalCostRate(user.id, currentYear);
                  const clientBillingRate = getClientBillingRate(user.id);
                  
                  return (
                    <div key={user.id} className="flex items-center justify-between p-3 border rounded-lg" style={{ borderColor: '#e0e0e0', fontSize: '13px' }}>
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-full flex-shrink-0"
                          style={{ 
                            backgroundColor: brioColors.roles[user.jobRole] || '#D4C4A0',
                            border: `4px solid ${teams.find(t => t.id === user.teamId)?.outlineColor || '#5B7A99'}`,
                            width: '32px',
                            height: '32px'
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 400 }}>{user.name}</div>
                          <div style={{ fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{user.jobRole} - L{user.jobLevel}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <div style={{ fontWeight: 300, color: '#666666' }}>Monthly Salary</div>
                          <div style={{ fontWeight: 400 }}>{fmtCurr(user.costRate)}</div>
                        </div>
                        <div className="text-right">
                          <div style={{ fontWeight: 300, color: '#666666' }}>Contracted Hours</div>
                          <div style={{ fontWeight: 400 }}>{internalCost.contractedHours}h/month</div>
                          <div style={{ fontWeight: 200, fontStyle: 'italic', color: '#666666', fontSize: '11px' }}>
                            Set in Team page
                          </div>
                        </div>
                        <div className="text-right">
                          <div style={{ fontWeight: 300, color: '#666666' }}>Salary Markup Factor</div>
                          <div style={{ fontWeight: 400, color: '#9F902A' }}>{internalCost.salaryMarkupFactor.toFixed(3)}×</div>
                          <div style={{ fontWeight: 200, fontStyle: 'italic', color: '#666666', fontSize: '11px' }}>Applied to salary</div>
                        </div>
                        <div className="text-right">
                          <div style={{ fontWeight: 300, color: '#666666' }}>Internal Cost Rate</div>
                          <div style={{ fontWeight: 400, color: '#7F7321' }}>₹{Math.round(internalCost.hourlyInternalCost).toLocaleString('en-IN')}/h</div>
                          <div style={{ fontWeight: 200, fontStyle: 'italic', color: '#666666', fontSize: '11px' }}>Salary × {internalCost.salaryMarkupFactor.toFixed(2)} ÷ {internalCost.contractedHours}h</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}


        {view === 'timeline' && (currentUser.role === 'admin' || currentUser.role === 'supervisor') && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-2">Project Tracking & Invoicing</h2>
                <p className="text-sm text-slate-600">Track stage completion, client approvals, and invoice payments</p>
              </div>

              {(() => {
                // Get available projects based on role
                const availableProjects = currentUser.role === 'supervisor' ? getSupervisedProjects() : getSortedProjects();
                
                // Check if there are any projects
                if (!availableProjects || availableProjects.length === 0) {
                  return (
                    <div className="text-center py-12 text-slate-500">
                      <p className="mb-2">No projects available</p>
                      {currentUser.role === 'supervisor' && (
                        <p className="text-xs">You are not assigned to supervise any projects. Contact an admin to assign projects to you.</p>
                      )}
                    </div>
                  );
                }

                // Get the current project ID (selected or default to first)
                const defaultProjectId = availableProjects[0].id;
                const currentProjectId = selectedTimelineProject || defaultProjectId;
                
                // Find the actual project
                const project = availableProjects.find(p => Number(p.id) === Number(currentProjectId));
                
                return (
                  <>
                    {/* Project Selection Dropdown */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-slate-700">Select Project:</label>
                        <span className="text-xs text-slate-500">
                          {availableProjects.length} {availableProjects.length === 1 ? 'project' : 'projects'}
                        </span>
                      </div>
                      <select
                        value={currentProjectId}
                        onChange={(e) => {
                          const newId = Number(e.target.value);
                          setSelectedTimelineProject(newId);
                        }}
                        className="w-full md:w-96 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        {availableProjects.map(p => {
                          const c = clients.find(x => x.id === p.clientId);
                          return (
                            <option key={p.id} value={p.id}>
                              {p.name} {c ? `- ${c.name}` : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Project Details and Table */}
                    {!project ? (
                      <div className="text-center py-12 text-slate-500 bg-red-50 border border-red-200 rounded-lg">
                        <p className="mb-2 font-semibold text-red-700">Debug Info - Project Not Found</p>
                        <p className="text-xs">Current Project ID: {currentProjectId} (type: {typeof currentProjectId})</p>
                        <p className="text-xs">Available Project IDs: {availableProjects.map(p => `${p.id} (${typeof p.id})`).join(', ')}</p>
                        <p className="text-xs mt-2">Selected: {selectedTimelineProject || 'none'}</p>
                        <p className="text-xs">Default: {defaultProjectId}</p>
                      </div>
                    ) : (
                      <>
                        {(() => {
                          const client = clients.find(c => c.id === project.clientId);
                          
                          // Initialize timeline tracking if not exists
                          if (!project.stageTimeline) {
                            project.stageTimeline = {};
                          }

                const standardStages = [
                  { key: 'advance', name: 'Advance' },
                  { key: 'cd_ad', name: 'CD AD' },
                  { key: 'cd_id', name: 'CD ID' },
                  { key: 'sd_ad', name: 'SD AD' },
                  { key: 'sd_id', name: 'SD ID' },
                  { key: 'dd_ad', name: 'DD AD' },
                  { key: 'dd_id', name: 'DD ID' },
                  { key: 'aoc_ad', name: 'AoC AD' },
                  { key: 'aoc_id', name: 'AoC ID' },
                  { key: 'td_ad', name: 'TD AD' },
                  { key: 'td_id', name: 'TD ID' },
                  { key: 'gfc1', name: 'GFC 1' },
                  { key: 'gfc2', name: 'GFC 2' },
                  { key: 'gfc3', name: 'GFC 3' },
                  { key: 'completion', name: 'Completion' },
                  { key: 'cc', name: 'CC (Construction Coordination)' }
                ];

                // Calculate reminders
                const calculateReminders = () => {
                  const reminders = [];
                  const today = new Date();
                  
                  standardStages.forEach(stage => {
                    const timeline = project.stageTimeline[stage.key] || {};
                    
                    // Invoice follow-up reminder (7 working days after invoice date)
                    if (timeline.invoiceDate && !timeline.paidDate) {
                      const invoiceDate = new Date(timeline.invoiceDate);
                      let workingDays = 0;
                      let checkDate = new Date(invoiceDate);
                      
                      while (workingDays < 7) {
                        checkDate.setDate(checkDate.getDate() + 1);
                        const day = checkDate.getDay();
                        if (day !== 0 && day !== 6) workingDays++; // Skip weekends
                      }
                      
                      const daysUntilFollowup = Math.ceil((checkDate - today) / (1000 * 60 * 60 * 24));
                      
                      if (daysUntilFollowup <= 0) {
                        reminders.push({
                          stage: stage.name,
                          type: 'followup',
                          message: `Invoice follow-up ${Math.abs(daysUntilFollowup)} days overdue`,
                          severity: 'high'
                        });
                      } else if (daysUntilFollowup <= 3) {
                        reminders.push({
                          stage: stage.name,
                          type: 'followup',
                          message: `Invoice follow-up due in ${daysUntilFollowup} days`,
                          severity: 'medium'
                        });
                      }
                      
                      // Weekly payment reminder if unpaid for more than 7 days after follow-up
                      const daysSinceInvoice = Math.ceil((today - invoiceDate) / (1000 * 60 * 60 * 24));
                      if (daysSinceInvoice > 14) {
                        const weeksOverdue = Math.floor((daysSinceInvoice - 14) / 7);
                        reminders.push({
                          stage: stage.name,
                          type: 'payment',
                          message: `Payment overdue (${weeksOverdue} weeks past follow-up)`,
                          severity: 'high'
                        });
                      }
                    }
                  });
                  
                  return reminders;
                };

                const reminders = calculateReminders();

                const updateStageTimeline = (stageKey, field, value) => {
                  setProjects(projects.map(p => {
                    if (p.id === project.id) {
                      const newTimeline = {...(p.stageTimeline || {})};
                      newTimeline[stageKey] = {...(newTimeline[stageKey] || {}), [field]: value};
                      return {...p, stageTimeline: newTimeline};
                    }
                    return p;
                  }));
                };

                const getStageStatus = (stage) => {
                  const timeline = project.stageTimeline[stage.key] || {};
                  if (timeline.paidDate) return { status: 'Paid', color: 'text-green-600 bg-green-50' };
                  if (timeline.invoiceDate && !timeline.paidDate) return { status: 'Invoiced', color: 'text-orange-600 bg-orange-50' };
                  if (timeline.clientApprovalDate) return { status: 'Approved', color: 'text-blue-600 bg-blue-50' };
                  if (timeline.actualDate) return { status: 'Completed', color: 'text-purple-600 bg-purple-50' };
                  if (timeline.targetDate) return { status: 'Planned', color: 'text-slate-600 bg-slate-50' };
                  return { status: 'Not Started', color: 'text-slate-400 bg-slate-50' };
                };

                return (
                  <>
                    {/* Project Info Bar */}
                    <div className="bg-gradient-to-r from-blue-50 to-white border border-blue-200 rounded-lg p-4 mb-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-3 h-3 rounded-full" style={{backgroundColor: project.color}}/>
                            <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400, lineHeight: '18px' }}>{project.name}</h3>
                          </div>
                          <div className="text-sm text-slate-600">
                            Client: {client?.name} | Budget: {fmtCurr(project.budget)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Active Reminders */}
                    {reminders.length > 0 && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                        <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                          🔔 Active Reminders ({reminders.length})
                        </h4>
                        <div className="space-y-1">
                          {reminders.map((r, idx) => (
                            <div key={idx} className={`text-sm ${r.severity === 'high' ? 'text-red-700 font-medium' : 'text-red-600'}`}>
                              • {r.stage}: {r.message}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Timeline Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead>
                          <tr className="bg-slate-100 border-b-2 border-slate-300">
                            <th className="p-3 text-left font-semibold sticky left-0 bg-slate-100 z-10 min-w-[120px]">Stage</th>
                            <th className="p-3 text-left font-semibold min-w-[100px]">Budget %</th>
                            <th className="p-3 text-left font-semibold min-w-[130px]">Target Date</th>
                            <th className="p-3 text-left font-semibold min-w-[130px]">Actual Date</th>
                            <th className="p-3 text-left font-semibold min-w-[130px]">Client Approval</th>
                            <th className="p-3 text-left font-semibold min-w-[130px]">Invoice Date</th>
                            <th className="p-3 text-left font-semibold min-w-[130px]">Paid Date</th>
                            <th className="p-3 text-left font-semibold min-w-[120px]">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {standardStages.map((stage, index) => {
                            const timeline = project.stageTimeline[stage.key] || {};
                            const allocation = project.budgetAllocation?.[stage.key] || 0;
                            const statusInfo = getStageStatus(stage);
                            
                            return (
                              <tr key={stage.key} className={`border-b hover:bg-slate-50 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-25'}`}>
                                <td className="p-3 font-medium sticky left-0 bg-white z-10">{stage.name}</td>
                                <td className="p-3 text-slate-600">{allocation}%</td>
                                <td className="p-3">
                                  <input
                                    type="date"
                                    value={timeline.targetDate || ''}
                                    onChange={(e) => updateStageTimeline(stage.key, 'targetDate', e.target.value)}
                                    className="px-2 py-1 border rounded w-full text-xs"
                                  />
                                </td>
                                <td className="p-3">
                                  <input
                                    type="date"
                                    value={timeline.actualDate || ''}
                                    onChange={(e) => updateStageTimeline(stage.key, 'actualDate', e.target.value)}
                                    className="px-2 py-1 border rounded w-full text-xs"
                                  />
                                </td>
                                <td className="p-3">
                                  <input
                                    type="date"
                                    value={timeline.clientApprovalDate || ''}
                                    onChange={(e) => updateStageTimeline(stage.key, 'clientApprovalDate', e.target.value)}
                                    className="px-2 py-1 border rounded w-full text-xs"
                                  />
                                </td>
                                <td className="p-3">
                                  <input
                                    type="date"
                                    value={timeline.invoiceDate || ''}
                                    onChange={(e) => updateStageTimeline(stage.key, 'invoiceDate', e.target.value)}
                                    className="px-2 py-1 border rounded w-full text-xs"
                                  />
                                </td>
                                <td className="p-3">
                                  <input
                                    type="date"
                                    value={timeline.paidDate || ''}
                                    onChange={(e) => updateStageTimeline(stage.key, 'paidDate', e.target.value)}
                                    className="px-2 py-1 border rounded w-full text-xs"
                                  />
                                </td>
                                <td className="p-3">
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${statusInfo.color}`}>
                                    {statusInfo.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Legend */}
                    <div className="mt-6 bg-slate-50 rounded-lg p-4">
                      <h4 className="font-semibold mb-3">Status Legend & Reminders</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 rounded text-xs font-medium text-green-600 bg-green-50">Paid</span>
                          <span className="text-slate-600">Payment received</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 rounded text-xs font-medium text-orange-600 bg-orange-50">Invoiced</span>
                          <span className="text-slate-600">Awaiting payment</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 rounded text-xs font-medium text-blue-600 bg-blue-50">Approved</span>
                          <span className="text-slate-600">Client approved</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 rounded text-xs font-medium text-purple-600 bg-purple-50">Completed</span>
                          <span className="text-slate-600">Work finished</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-1 rounded text-xs font-medium text-slate-600 bg-slate-50">Planned</span>
                          <span className="text-slate-600">Target date set</span>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t text-xs text-slate-600">
                        <p>• <strong>Invoice Follow-up:</strong> Automatic reminder 7 working days after invoice date</p>
                        <p>• <strong>Weekly Payment Reminder:</strong> Sent weekly if unpaid 14+ days after invoice</p>
                        <p>• <strong>Auto-stop:</strong> Reminders stop automatically when paid date is entered</p>
                      </div>
                    </div>
                  </>
                );
              })()}
                      </>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}
        
        
        {view === 'timeoff' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Time Off Requests</h2>
                  <p className="text-sm text-slate-600 mt-1">Manage vacation, sick leave, and personal time off</p>
                </div>
                <button onClick={() => setModal('addTimeOff')} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                  <Plus className="w-4 h-4"/>Request Time Off
                </button>
              </div>
              
              <div className="space-y-2">
                {timeOff.filter(to => currentUser.role==='admin' || to.userId===currentUser.id).map(to => {
                  const u = users.find(x => x.id === to.userId);
                  return (
                    <div key={to.id} className="flex justify-between items-center p-4 border rounded-lg hover:bg-slate-50">
                      <div className="flex-1">
                        {currentUser.role === 'admin' && <div className="font-medium text-lg mb-1">{u?.name}</div>}
                        <div className="flex items-center gap-3 text-sm">
                          <span className="capitalize font-medium">{to.type}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-600">{to.startDate} to {to.endDate}</span>
                          <span className="text-slate-400">•</span>
                          <span className="font-medium text-blue-600">{to.days} {to.days === 1 ? 'day' : 'days'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded text-sm font-medium ${
                          to.status==='approved'?'bg-green-100 text-green-700':
                          to.status==='pending'?'bg-yellow-100 text-yellow-700':
                          'bg-red-100 text-red-700'
                        }`}>
                          {to.status}
                        </span>
                        {currentUser.role === 'admin' && to.status === 'pending' && (
                          <div className="flex gap-2">
                            <button 
                              onClick={() => {
                                setTimeOff(timeOff.map(t => t.id === to.id ? {...t, status: 'approved'} : t));
                              }}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 font-medium"
                              title="Approve request"
                            >
                              Approve
                            </button>
                            <button 
                              onClick={() => {
                                setTimeOff(timeOff.map(t => t.id === to.id ? {...t, status: 'rejected'} : t));
                              }}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 font-medium"
                              title="Reject request"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {timeOff.filter(to => currentUser.role==='admin' || to.userId===currentUser.id).length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                    <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300"/>
                    <p>No time off requests yet</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold">Company Holidays</h2>
                  <p className="text-sm text-slate-600 mt-1">Organization-wide holidays and observances</p>
                </div>
                {currentUser.role === 'admin' && (
                  <button onClick={() => setModal('addHoliday')} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                    <Plus className="w-4 h-4"/>Add Holiday
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {holidays.map(h => (
                  <div key={h.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 bg-gradient-to-r from-blue-50 to-white">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">🎉</div>
                      <div>
                        <div className="font-medium text-lg">{h.name}</div>
                        <div className="text-sm text-slate-600">{new Date(h.date).toLocaleDateString('en-IN', {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'})}</div>
                      </div>
                    </div>
                    {currentUser.role === 'admin' && (
                      <button 
                        onClick={() => {
                          if(confirm(`Delete holiday "${h.name}"?`)) {
                            setHolidays(holidays.filter(x => x.id !== h.id));
                          }
                        }}
                        className="text-red-600 hover:bg-red-50 p-2 rounded"
                        title="Delete holiday"
                      >
                        <Trash2 className="w-4 h-4"/>
                      </button>
                    )}
                  </div>
                ))}
                {holidays.length === 0 && (
                  <div className="col-span-2 text-center py-12 text-slate-500">
                    <Calendar className="w-12 h-12 mx-auto mb-3 text-slate-300"/>
                    <p>No holidays added yet</p>
                  </div>
                )}
              </div>
            </div>

            {currentUser.role === 'admin' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">📋 Admin Features</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Approve or reject pending time off requests</li>
                  <li>• Add and manage company-wide holidays</li>
                  <li>• View all team members' time off requests</li>
                  <li>• Holidays are automatically shown in the Calendar view</li>
                </ul>
              </div>
            )}
          </div>
        )}
        
        {view === 'manage' && (
          <div className="space-y-6" style={{ fontFamily: 'Raleway, sans-serif' }}>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400, lineHeight: '18px' }}>Projects</h3>
                {currentUser.role === 'admin' && (
                  <button 
                    onClick={() => setModal('addProject')} 
                    className="px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
                    style={{
                      background: '#9F902A',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '13px',
                      fontWeight: 400
                    }}
                    onMouseEnter={(e) => e.target.style.background = '#7F7321'}
                    onMouseLeave={(e) => e.target.style.background = '#9F902A'}
                  >
                    <Plus className="w-4 h-4"/>Add Project
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {getSortedProjects().map(p => {
                  const c = clients.find(x => x.id === p.clientId);
                  return (
                    <div key={p.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50" style={{ borderColor: '#e0e0e0' }}>
                      <div className="flex items-center gap-3">
                        <div className="w-4 h-4 rounded-full" style={{backgroundColor:p.color}}/>
                        <div style={{ fontFamily: 'Raleway, sans-serif' }}>
                          <div className="font-medium" style={{ fontWeight: 400, fontSize: '13px' }}>{p.name}</div>
                          <div className="text-sm text-slate-600" style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>{c?.name}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {currentUser.role === 'admin' && (
                          <>
                            <div className="text-sm text-slate-600" style={{ fontSize: '13px', fontWeight: 300, color: '#666666', fontFamily: 'Raleway, sans-serif' }}>Budget: {fmtCurr(p.budget)}</div>
                            <button 
                              onClick={() => {
                                const retainerConfig = p.retainerConfig || {
                                  monthlyAmount: 0,
                                  startDate: null,
                                  totalMonths: 12,
                                  status: 'inactive'
                                };
                                setForm({
                                  editProjectId: p.id,
                                  projectName: p.name,
                                  clientId: p.clientId,
                                  category: p.category || '',
                                  color: p.color,
                                  budget: p.budget,
                                  supervisors: p.supervisors || [],
                                  budgetAllocation: p.budgetAllocation || {},
                                  retainerMonthlyAmount: retainerConfig.monthlyAmount,
                                  retainerStartDate: retainerConfig.startDate,
                                  retainerTotalMonths: retainerConfig.totalMonths,
                                  retainerStatus: retainerConfig.status
                                });
                                setModal('editProject');
                              }}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-2 rounded"
                              title="Edit project"
                            >
                              <Edit2 className="w-4 h-4"/>
                            </button>
                            <button 
                              onClick={() => {
                                setForm({
                                  deleteProjectId: p.id,
                                  deleteProjectName: p.name
                                });
                                setModal('confirmDeleteProject');
                              }}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 rounded"
                              title="Delete project"
                            >
                              <Trash2 className="w-4 h-4"/>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {currentUser.role !== 'admin' && (
                <p className="text-sm text-slate-500 mt-4">All users can add time to any project. Contact admin to create new projects.</p>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400, lineHeight: '18px' }}>Clients</h3>
                {currentUser.role === 'admin' && (
                  <button onClick={() => setModal('addClient')} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                    <Plus className="w-4 h-4"/>Add Client
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {clients.map(c => (
                  <div key={c.id} className="p-3 border rounded-lg hover:bg-slate-50">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-sm text-slate-600">{c.email}</div>
                  </div>
                ))}
              </div>
              {currentUser.role !== 'admin' && (
                <p className="text-sm text-slate-500 mt-4">Contact admin to add new clients.</p>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold" style={{ fontSize: '15px', fontWeight: 400, lineHeight: '18px' }}>Stages</h3>
                <div className="flex gap-2">
                  {currentUser.role === 'admin' && (
                    <>
                      <button onClick={() => {
                        const defaultStages = [
                          { id: 1, name: 'Advance' },
                          { id: 2, name: 'CD AD' },
                          { id: 3, name: 'CD ID' },
                          { id: 4, name: 'SD AD' },
                          { id: 5, name: 'SD ID' },
                          { id: 6, name: 'DD AD' },
                          { id: 7, name: 'DD ID' },
                          { id: 8, name: 'AoC AD' },
                          { id: 9, name: 'AoC ID' },
                          { id: 10, name: 'TD AD' },
                          { id: 11, name: 'TD ID' },
                          { id: 12, name: 'GFC 1' },
                          { id: 13, name: 'GFC 2' },
                          { id: 14, name: 'GFC 3' },
                          { id: 15, name: 'Completion' },
                          { id: 16, name: 'CC' }
                        ];
                        // Keep custom stages (ID > 16) and add default stages
                        const customStages = tasks.filter(t => t.id > 16);
                        setTasks([...defaultStages, ...customStages]);
                        setForm({importMessage: 'Default stages have been restored!'});
                        setModal('importSuccess');
                      }} className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm">
                        Reset to Default
                      </button>
                      <button onClick={() => setModal('addTask')} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <Plus className="w-4 h-4"/>Add Stage
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                {tasks.map(t => {
                  // Map task IDs to full names from standard budget allocation table
                  const stageFullNames = {
                    1: 'Advance',
                    2: 'CD AD (Concept Design - Architecture)',
                    3: 'CD ID (Concept Design - Interior)',
                    4: 'SD AD (Schematic Design - Architecture)',
                    5: 'SD ID (Schematic Design - Interior)',
                    6: 'DD AD (Design Development - Architecture)',
                    7: 'DD ID (Design Development - Interior)',
                    8: 'AoC AD (Awarding of Contractor - Architecture)',
                    9: 'AoC ID (Awarding of Contractor - Interior)',
                    10: 'TD AD (Tender Design - Architecture)',
                    11: 'TD ID (Tender Design - Interior)',
                    12: 'GFC 1 (Good for Construction 1)',
                    13: 'GFC 2 (Good for Construction 2)',
                    14: 'GFC 3 (Good for Construction 3)',
                    15: 'Completion',
                    16: 'CC (Construction Coordination)'
                  };
                  
                  const displayName = stageFullNames[t.id] || t.name;
                  
                  return (
                    <div key={t.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50">
                      <div className="font-medium">{displayName}</div>
                      {currentUser.role === 'admin' && t.id > 16 && (
                        <button onClick={() => {
                          setForm({
                            deleteStageId: t.id,
                            deleteStageName: t.name
                          });
                          setModal('confirmDeleteStage');
                        }} className="text-red-600 hover:text-red-700 p-2">
                          <Trash2 className="w-4 h-4"/>
                        </button>
                      )}
                      {currentUser.role === 'admin' && t.id <= 16 && (
                        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">Default</span>
                      )}
                    </div>
                  );
                })}
              </div>
              {currentUser.role !== 'admin' && (
                <p className="text-sm text-slate-500 mt-4">All users can add time to any stage. Contact admin to create new stages.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {modal === 'addTime' && (() => {
        // Get current week start (Monday)
        const weekStart = form.weekStart ? new Date(form.weekStart) : (() => {
          const today = new Date();
          const day = today.getDay();
          const diff = day === 0 ? -6 : 1 - day; // Adjust to Monday
          const monday = new Date(today);
          monday.setDate(today.getDate() + diff);
          return monday;
        })();

        // Generate week days (Mon-Sun)
        const weekDays = Array.from({ length: 7 }, (_, i) => {
          const date = new Date(weekStart);
          date.setDate(weekStart.getDate() + i);
          return date;
        });

        // Get user's allocated projects
        const userAllocations = allocations.filter(a => a.userId === currentUser.id);
        const userProjectIds = [...new Set(userAllocations.map(a => a.projectId))];
        const userProjects = projects.filter(p => userProjectIds.includes(p.id));

        // Initialize timesheet data if not exists
        if (!form.timesheetData) {
          const initialData = {};
          
          // Get week date range
          const weekEndDate = new Date(weekStart);
          weekEndDate.setDate(weekStart.getDate() + 6);
          const weekStartStr = weekStart.toISOString().split('T')[0];
          const weekEndStr = weekEndDate.toISOString().split('T')[0];
          
          // Get existing entries for this week
          const weekEntries = timeEntries.filter(e => 
            e.userId === currentUser.id && 
            e.date >= weekStartStr && 
            e.date <= weekEndStr
          );
          
          userProjects.forEach(p => {
            initialData[p.id] = {};
            weekDays.forEach(day => {
              const dateKey = day.toISOString().split('T')[0];
              
              // Check if there's an existing entry for this project and date
              const existingEntry = weekEntries.find(e => 
                e.projectId === p.id && 
                e.date === dateKey
              );
              
              if (existingEntry) {
                // Load existing entry data
                initialData[p.id][dateKey] = {
                  hours: (existingEntry.duration / 3600).toString(),
                  taskId: existingEntry.taskId.toString(),
                  billable: existingEntry.billable,
                  entryId: existingEntry.id // Store entry ID to update instead of creating new
                };
              } else {
                // Empty cell
                initialData[p.id][dateKey] = {
                  hours: '',
                  taskId: '',
                  billable: false
                };
              }
            });
          });
          setForm({ ...form, weekStart: weekStart.toISOString().split('T')[0], timesheetData: initialData });
        }

        const timesheetData = form.timesheetData || {};

        // Calculate totals
        const dayTotals = weekDays.map(day => {
          const dateKey = day.toISOString().split('T')[0];
          let total = 0;
          userProjects.forEach(p => {
            const hours = parseFloat(timesheetData[p.id]?.[dateKey]?.hours || 0);
            total += hours;
          });
          return total;
        });

        const projectTotals = userProjects.map(p => {
          let total = 0;
          weekDays.forEach(day => {
            const dateKey = day.toISOString().split('T')[0];
            const hours = parseFloat(timesheetData[p.id]?.[dateKey]?.hours || 0);
            total += hours;
          });
          return total;
        });

        const grandTotal = dayTotals.reduce((sum, t) => sum + t, 0);

        return (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-7xl max-h-[95vh] flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center p-4 border-b bg-slate-50 rounded-t-lg">
                <div>
                  <h3 className="text-lg font-bold">Weekly Timesheet</h3>
                  <p className="text-sm text-slate-600">
                    Week of {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const newStart = new Date(weekStart);
                      newStart.setDate(weekStart.getDate() - 7);
                      setForm({ ...form, weekStart: newStart.toISOString().split('T')[0], timesheetData: null });
                    }}
                    className="p-2 hover:bg-slate-200 rounded"
                    title="Previous week"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      const newStart = new Date(weekStart);
                      newStart.setDate(weekStart.getDate() + 7);
                      setForm({ ...form, weekStart: newStart.toISOString().split('T')[0], timesheetData: null });
                    }}
                    className="p-2 hover:bg-slate-200 rounded"
                    title="Next week"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button onClick={() => { setModal(null); setForm({}); }} className="text-slate-400 hover:text-slate-600 p-2">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Toolbar */}
              {userProjects.length > 0 && (
                <div className="px-4 py-3 border-b bg-white flex items-center gap-2">
                  <button
                    onClick={() => {
                      // Get last week's start date
                      const lastWeekStart = new Date(weekStart);
                      lastWeekStart.setDate(weekStart.getDate() - 7);
                      const lastWeekEnd = new Date(lastWeekStart);
                      lastWeekEnd.setDate(lastWeekStart.getDate() + 6);
                      
                      // Get entries from last week for current user
                      const lastWeekEntries = timeEntries.filter(e => {
                        if (e.userId !== currentUser.id) return false;
                        const entryDate = new Date(e.date);
                        return entryDate >= lastWeekStart && entryDate <= lastWeekEnd;
                      });
                      
                      if (lastWeekEntries.length === 0) {
                        alert('No entries found for last week.');
                        return;
                      }
                      
                      // Convert last week's entries to current week's timesheet data
                      const newTimesheetData = { ...timesheetData };
                      
                      lastWeekEntries.forEach(entry => {
                        // Find the corresponding day in current week
                        const lastWeekDate = new Date(entry.date);
                        const dayOfWeek = lastWeekDate.getDay();
                        const dayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Monday = 0, Sunday = 6
                        
                        const currentWeekDate = new Date(weekStart);
                        currentWeekDate.setDate(weekStart.getDate() + dayOffset);
                        const dateKey = currentWeekDate.toISOString().split('T')[0];
                        
                        // Only copy if project is in user's current allocations
                        if (userProjectIds.includes(entry.projectId)) {
                          if (!newTimesheetData[entry.projectId]) {
                            newTimesheetData[entry.projectId] = {};
                          }
                          
                          newTimesheetData[entry.projectId][dateKey] = {
                            hours: (entry.duration / 3600).toString(),
                            taskId: entry.taskId.toString(),
                            billable: entry.billable
                          };
                        }
                      });
                      
                      setForm({ ...form, timesheetData: newTimesheetData });
                      alert(`Copied ${lastWeekEntries.length} entries from last week!`);
                    }}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 flex items-center gap-2"
                  >
                    <Clock className="w-4 h-4" />
                    Copy Last Week
                  </button>
                  
                  <button
                    onClick={() => {
                      const templateName = prompt('Enter template name:');
                      if (!templateName || templateName.trim() === '') {
                        return;
                      }
                      
                      // Check if any hours are entered
                      let hasData = false;
                      Object.values(timesheetData || {}).forEach(projectData => {
                        Object.values(projectData).forEach(dayData => {
                          if (dayData.hours && parseFloat(dayData.hours) > 0) {
                            hasData = true;
                          }
                        });
                      });
                      
                      if (!hasData) {
                        alert('Please enter some hours before saving as template.');
                        return;
                      }
                      
                      // Save template (without specific dates, just day patterns)
                      const template = {
                        id: Date.now(),
                        name: templateName.trim(),
                        userId: currentUser.id,
                        data: {}, // Store by project and day of week (0-6)
                        createdAt: new Date().toISOString()
                      };
                      
                      // Convert date-based data to day-of-week based
                      Object.keys(timesheetData).forEach(projectId => {
                        template.data[projectId] = {};
                        weekDays.forEach((day, dayIdx) => {
                          const dateKey = day.toISOString().split('T')[0];
                          const cellData = timesheetData[projectId][dateKey];
                          if (cellData && cellData.hours && parseFloat(cellData.hours) > 0) {
                            template.data[projectId][dayIdx] = {
                              hours: cellData.hours,
                              taskId: cellData.taskId,
                              billable: cellData.billable
                            };
                          }
                        });
                      });
                      
                      setTimesheetTemplates([...timesheetTemplates, template]);
                      alert(`Template "${templateName}" saved successfully!`);
                    }}
                    className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium hover:bg-green-200 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Save as Template
                  </button>
                  
                  <div className="relative">
                    <button
                      onClick={() => {
                        const userTemplates = timesheetTemplates.filter(t => t.userId === currentUser.id);
                        if (userTemplates.length === 0) {
                          alert('No templates saved yet. Use "Save as Template" to create one.');
                          return;
                        }
                        setForm({ ...form, showTemplateMenu: !form.showTemplateMenu });
                      }}
                      className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium hover:bg-purple-200 flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Load Template
                    </button>
                    
                    {form.showTemplateMenu && (() => {
                      const userTemplates = timesheetTemplates.filter(t => t.userId === currentUser.id);
                      return (
                        <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg z-20 min-w-[250px]">
                          <div className="p-2 border-b font-semibold text-sm">Your Templates</div>
                          {userTemplates.map(template => (
                            <div key={template.id} className="flex items-center justify-between p-2 hover:bg-slate-50 border-b last:border-b-0">
                              <button
                                onClick={() => {
                                  // Load template data into current week
                                  const newTimesheetData = {};
                                  
                                  Object.keys(template.data).forEach(projectId => {
                                    // Check if user still has access to this project
                                    if (userProjectIds.includes(parseInt(projectId))) {
                                      newTimesheetData[projectId] = {};
                                      
                                      Object.keys(template.data[projectId]).forEach(dayIdx => {
                                        const day = weekDays[parseInt(dayIdx)];
                                        const dateKey = day.toISOString().split('T')[0];
                                        newTimesheetData[projectId][dateKey] = {
                                          ...template.data[projectId][dayIdx]
                                        };
                                      });
                                    }
                                  });
                                  
                                  setForm({ ...form, timesheetData: newTimesheetData, showTemplateMenu: false });
                                  alert(`Template "${template.name}" loaded!`);
                                }}
                                className="flex-1 text-left text-sm"
                              >
                                <div className="font-medium">{template.name}</div>
                                <div className="text-xs text-slate-500">
                                  {new Date(template.createdAt).toLocaleDateString()}
                                </div>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm(`Delete template "${template.name}"?`)) {
                                    setTimesheetTemplates(timesheetTemplates.filter(t => t.id !== template.id));
                                    alert('Template deleted.');
                                  }
                                }}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                title="Delete template"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                          <button
                            onClick={() => setForm({ ...form, showTemplateMenu: false })}
                            className="w-full p-2 text-sm text-slate-600 hover:bg-slate-50"
                          >
                            Close
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* Timesheet Grid */}
              <div className="flex-1 overflow-auto p-4">
                {userProjects.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <Briefcase className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>You are not allocated to any projects.</p>
                    <p className="text-sm mt-2">Contact your supervisor to be assigned to projects.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-100 border-b-2 border-slate-300">
                          <th className="p-3 text-left font-semibold sticky left-0 bg-slate-100 z-10 min-w-[200px]">Project</th>
                          {weekDays.map((day, idx) => (
                            <th key={idx} className="p-2 text-center font-semibold min-w-[140px]">
                              <div>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx]}</div>
                              <div className="text-xs font-normal text-slate-600">{day.getDate()}/{day.getMonth() + 1}</div>
                            </th>
                          ))}
                          <th className="p-2 text-center font-semibold bg-slate-200 min-w-[80px]">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userProjects.map((project, pIdx) => {
                          const client = clients.find(c => c.id === project.clientId);
                          return (
                            <tr key={project.id} className={`border-b ${pIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
                              <td className="p-3 sticky left-0 bg-inherit z-10 border-r">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
                                  <div>
                                    <div className="font-medium">{project.name}</div>
                                    <div className="text-xs text-slate-600">{client?.name}</div>
                                  </div>
                                </div>
                              </td>
                              {weekDays.map((day, dIdx) => {
                                const dateKey = day.toISOString().split('T')[0];
                                const cellData = timesheetData[project.id]?.[dateKey] || { hours: '', taskId: '', billable: false };
                                
                                return (
                                  <td key={dIdx} className="p-1 border-r">
                                    <div className="space-y-1">
                                      <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        max="24"
                                        placeholder="0"
                                        value={cellData.hours}
                                        onChange={(e) => {
                                          const newData = { ...timesheetData };
                                          if (!newData[project.id]) newData[project.id] = {};
                                          if (!newData[project.id][dateKey]) newData[project.id][dateKey] = { hours: '', taskId: '', billable: false };
                                          newData[project.id][dateKey].hours = e.target.value;
                                          setForm({ ...form, timesheetData: newData });
                                        }}
                                        className="w-full px-2 py-1 text-sm border rounded focus:ring-1 focus:ring-blue-500"
                                      />
                                      <select
                                        value={cellData.taskId}
                                        onChange={(e) => {
                                          const newData = { ...timesheetData };
                                          if (!newData[project.id]) newData[project.id] = {};
                                          if (!newData[project.id][dateKey]) newData[project.id][dateKey] = { hours: '', taskId: '', billable: false };
                                          newData[project.id][dateKey].taskId = e.target.value;
                                          setForm({ ...form, timesheetData: newData });
                                        }}
                                        className="w-full px-2 py-1 text-xs border rounded focus:ring-1 focus:ring-blue-500"
                                        disabled={!cellData.hours}
                                      >
                                        <option value="">Stage</option>
                                        <option value="1">Advance</option>
                                        <option value="2">CD AD</option>
                                        <option value="3">CD ID</option>
                                        <option value="4">SD AD</option>
                                        <option value="5">SD ID</option>
                                        <option value="6">DD AD</option>
                                        <option value="7">DD ID</option>
                                        <option value="8">AoC AD</option>
                                        <option value="9">AoC ID</option>
                                        <option value="10">TD AD</option>
                                        <option value="11">TD ID</option>
                                        <option value="12">GFC 1</option>
                                        <option value="13">GFC 2</option>
                                        <option value="14">GFC 3</option>
                                        <option value="15">Completion</option>
                                        <option value="16">CC</option>
                                      </select>
                                      <label className="flex items-center gap-1 text-xs">
                                        <input
                                          type="checkbox"
                                          checked={cellData.billable}
                                          onChange={(e) => {
                                            const newData = { ...timesheetData };
                                            if (!newData[project.id]) newData[project.id] = {};
                                            if (!newData[project.id][dateKey]) newData[project.id][dateKey] = { hours: '', taskId: '', billable: false };
                                            newData[project.id][dateKey].billable = e.target.checked;
                                            setForm({ ...form, timesheetData: newData });
                                          }}
                                          className="w-3 h-3"
                                          disabled={!cellData.hours}
                                        />
                                        <span className="text-slate-600">Bill</span>
                                      </label>
                                    </div>
                                  </td>
                                );
                              })}
                              <td className="p-2 text-center font-bold bg-slate-100">
                                {projectTotals[pIdx].toFixed(1)}h
                              </td>
                            </tr>
                          );
                        })}
                        {/* Total Row */}
                        <tr className="bg-slate-200 border-t-2 border-slate-400 font-bold">
                          <td className="p-3 sticky left-0 bg-slate-200 z-10">Total</td>
                          {dayTotals.map((total, idx) => (
                            <td key={idx} className="p-2 text-center border-r">
                              {total.toFixed(1)}h
                            </td>
                          ))}
                          <td className="p-2 text-center bg-slate-300">
                            {grandTotal.toFixed(1)}h
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Footer */}
              {userProjects.length > 0 && (
                <div className="p-4 border-t bg-slate-50 flex justify-between items-center rounded-b-lg">
                  <div className="text-sm text-slate-600">
                    Total hours this week: <span className="font-bold text-slate-900">{grandTotal.toFixed(1)}h</span>
                  </div>
                  <button
                    onClick={() => {
                      // Create or update entries for all cells with hours
                      const newEntries = [];
                      const updatedEntries = [];
                      const deletedEntryIds = [];
                      let createCount = 0;
                      let updateCount = 0;
                      
                      userProjects.forEach(project => {
                        weekDays.forEach(day => {
                          const dateKey = day.toISOString().split('T')[0];
                          const cellData = timesheetData[project.id]?.[dateKey];
                          
                          if (cellData && cellData.hours && parseFloat(cellData.hours) > 0) {
                            const hours = parseFloat(cellData.hours);
                            const duration = hours * 3600; // Convert to seconds
                            const rdur = round(duration / 60) * 60; // Round based on settings
                            
                            if (cellData.entryId) {
                              // Update existing entry
                              const existingEntry = timeEntries.find(e => e.id === cellData.entryId);
                              if (existingEntry) {
                                updatedEntries.push({
                                  ...existingEntry,
                                  taskId: parseInt(cellData.taskId) || existingEntry.taskId,
                                  duration: rdur,
                                  billable: cellData.billable
                                });
                                updateCount++;
                              }
                            } else {
                              // Create new entry
                              newEntries.push({
                                id: Date.now() + createCount,
                                userId: currentUser.id,
                                projectId: project.id,
                                taskId: parseInt(cellData.taskId) || 1,
                                description: `Week of ${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
                                duration: rdur,
                                date: dateKey,
                                billable: cellData.billable || false,
                                notes: '',
                                approved: false
                              });
                              createCount++;
                            }
                          } else if (cellData && cellData.entryId && (!cellData.hours || parseFloat(cellData.hours) === 0)) {
                            // Mark entry for deletion if hours cleared
                            deletedEntryIds.push(cellData.entryId);
                          }
                        });
                      });
                      
                      if (newEntries.length === 0 && updatedEntries.length === 0 && deletedEntryIds.length === 0) {
                        alert('No changes to save. Please add hours to at least one cell.');
                        return;
                      }
                      
                      // Apply updates
                      let updatedTimeEntries = timeEntries.filter(e => !deletedEntryIds.includes(e.id));
                      
                      // Update existing entries
                      updatedTimeEntries = updatedTimeEntries.map(e => {
                        const updated = updatedEntries.find(u => u.id === e.id);
                        return updated || e;
                      });
                      
                      // Add new entries
                      updatedTimeEntries = [...newEntries, ...updatedTimeEntries];
                      
                      setTimeEntries(updatedTimeEntries);
                      
                      const messages = [];
                      if (createCount > 0) messages.push(`Created ${createCount} new ${createCount === 1 ? 'entry' : 'entries'}`);
                      if (updateCount > 0) messages.push(`Updated ${updateCount} ${updateCount === 1 ? 'entry' : 'entries'}`);
                      if (deletedEntryIds.length > 0) messages.push(`Deleted ${deletedEntryIds.length} ${deletedEntryIds.length === 1 ? 'entry' : 'entries'}`);
                      
                      alert(`Success! ${messages.join(', ')}.`);
                      setModal(null);
                      setForm({});
                    }}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Submit Timesheet
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {editing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Edit Entry</h3>
              <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <input type="text" value={editing.description} onChange={(e) => setEditing({...editing, description:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" placeholder="Hours" value={editing.hours} onChange={(e) => setEditing({...editing, hours:e.target.value})} className="px-3 py-2 border rounded-lg"/>
                <input type="number" placeholder="Minutes" value={editing.minutes} onChange={(e) => setEditing({...editing, minutes:e.target.value})} className="px-3 py-2 border rounded-lg"/>
              </div>
              <textarea value={editing.notes} onChange={(e) => setEditing({...editing, notes:e.target.value})} className="w-full px-3 py-2 border rounded-lg" rows="2"/>
              <button onClick={updateEntry} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Update</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'addTimeOff' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Request Time Off</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              {currentUser.role === 'admin' && (
                <select value={form.userId||currentUser.id} onChange={(e) => setForm({...form, userId:e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              )}
              <select value={form.timeOffType||''} onChange={(e) => setForm({...form, timeOffType:e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                <option value="">Select Type</option>
                <option value="vacation">Vacation</option>
                <option value="sick">Sick Leave</option>
                <option value="personal">Personal</option>
              </select>
              <input type="date" placeholder="Start" value={form.timeOffStart||''} onChange={(e) => setForm({...form, timeOffStart:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <input type="date" placeholder="End" value={form.timeOffEnd||''} onChange={(e) => setForm({...form, timeOffEnd:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <button onClick={() => {
                if(!form.timeOffStart || !form.timeOffEnd || !form.timeOffType) { alert('Fill all fields'); return; }
                const start = new Date(form.timeOffStart);
                const end = new Date(form.timeOffEnd);
                const days = Math.ceil((end-start)/86400000)+1;
                setTimeOff([...timeOff, {
                  id:Date.now(), 
                  userId:parseInt(form.userId)||currentUser.id, 
                  type:form.timeOffType, 
                  startDate:form.timeOffStart, 
                  endDate:form.timeOffEnd, 
                  status:currentUser.role==='admin'?'approved':'pending', 
                  days
                }]);
                setModal(null); 
                setForm({});
              }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Submit Request</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'addHoliday' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Add Holiday</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Holiday Name" value={form.holidayName||''} onChange={(e) => setForm({...form, holidayName:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <input type="date" value={form.holidayDate||''} onChange={(e) => setForm({...form, holidayDate:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <button onClick={() => {
                if(!form.holidayName || !form.holidayDate) { alert('Fill all fields'); return; }
                setHolidays([...holidays, {id:Date.now(), name:form.holidayName, date:form.holidayDate}]);
                setModal(null); 
                setForm({});
              }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Add Holiday</button>
            </div>
          </div>
        </div>
      )}


      {modal === 'addProject' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Add Project</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Project Name" value={form.projectName||''} onChange={(e) => setForm({...form, projectName:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <select value={form.clientId||''} onChange={(e) => setForm({...form, clientId:e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                <option value="">Select Client</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select 
                  value={form.category||''} 
                  onChange={(e) => setForm({...form, category:e.target.value})} 
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select Category</option>
                  <option value="cultural">Cultural</option>
                  <option value="educational">Educational</option>
                  <option value="houses">Houses</option>
                  <option value="housing">Housing</option>
                  <option value="hospitality">Hospitality</option>
                  <option value="institutional">Institutional</option>
                  <option value="interior">Interior</option>
                  <option value="ngo">NGO</option>
                  <option value="public">Public</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Project Color</label>
                <input type="color" value={form.color||'#3b82f6'} onChange={(e) => setForm({...form, color:e.target.value})} className="w-full h-10 rounded-lg"/>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Budget (₹)</label>
                <input type="number" step="100" placeholder="e.g., 1250000" value={form.budget||''} onChange={(e) => setForm({...form, budget:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
                <p className="text-xs text-slate-500 mt-1">Amounts are rounded to nearest ₹100</p>
              </div>
              <button onClick={() => {
                if(!form.projectName) { alert('Enter project name'); return; }
                setProjects([...projects, {
                  id:Date.now(), 
                  name:form.projectName, 
                  clientId:parseInt(form.clientId)||clients[0]?.id,
                  category:form.category||'',
                  color:form.color||'#3b82f6', 
                  budget:parseFloat(form.budget)||0,
                  supervisors: [],
                  budgetAllocation: {},
                  stageTimeline: {},
                  retainerConfig: {
                    monthlyAmount: 0,
                    startDate: null,
                    totalMonths: 12,
                    status: 'inactive'
                  }
                }]);
                setModal(null); 
                setForm({});
              }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Add Project</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'editProject' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2">
          <div className="bg-white rounded-lg max-w-2xl w-full h-[98vh] flex flex-col">
            <div className="flex justify-between items-center p-4 pb-3 border-b bg-white rounded-t-lg shrink-0 shadow-sm">
              <h3 className="text-lg font-bold">Edit Project</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="overflow-y-auto px-4 py-3 flex-1 pb-20" style={{WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain'}}>
              <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1">Project Name</label>
                <input type="text" placeholder="Project Name" value={form.projectName||''} onChange={(e) => setForm({...form, projectName:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Client</label>
                <select value={form.clientId||''} onChange={(e) => setForm({...form, clientId:e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="">Select Client</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <select 
                  value={form.category||''} 
                  onChange={(e) => setForm({...form, category:e.target.value})} 
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select Category</option>
                  <option value="cultural">Cultural</option>
                  <option value="educational">Educational</option>
                  <option value="houses">Houses</option>
                  <option value="housing">Housing</option>
                  <option value="hospitality">Hospitality</option>
                  <option value="institutional">Institutional</option>
                  <option value="interior">Interior</option>
                  <option value="ngo">NGO</option>
                  <option value="public">Public</option>
                </select>
                <p className="text-xs text-slate-500 mt-1">Used for filtering and comparing project types</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Project Color</label>
                <input type="color" value={form.color||'#3b82f6'} onChange={(e) => setForm({...form, color:e.target.value})} className="w-full h-10 rounded-lg"/>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Base Budget (₹)</label>
                <input 
                  type="number" 
                  step="100"
                  placeholder="e.g., 1250000" 
                  value={form.budget||''} 
                  onChange={(e) => setForm({...form, budget:e.target.value})} 
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <p className="text-xs text-slate-500 mt-1">Budget excluding CC retainer (rounded to nearest ₹100)</p>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Briefcase className="w-5 h-5"/>
                  CC (Construction Coordination) Retainer
                </h4>
                <p className="text-sm text-slate-600 mb-3">Configure monthly retainer payments for construction coordination</p>
                
                <div className="space-y-3 bg-slate-50 p-4 rounded-lg">
                  <div>
                    <label className="block text-sm font-medium mb-1">Monthly Retainer Amount (₹)</label>
                    <input 
                      type="number" 
                      step="100"
                      placeholder="e.g., 50000" 
                      value={form.retainerMonthlyAmount||0} 
                      onChange={(e) => setForm({...form, retainerMonthlyAmount:e.target.value})} 
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Start Date</label>
                    <input 
                      type="date" 
                      value={form.retainerStartDate||''} 
                      onChange={(e) => setForm({...form, retainerStartDate:e.target.value})} 
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Total Months</label>
                    <input 
                      type="number" 
                      min="1"
                      max="60"
                      placeholder="12" 
                      value={form.retainerTotalMonths||12} 
                      onChange={(e) => setForm({...form, retainerTotalMonths:e.target.value})} 
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Status</label>
                    <select 
                      value={form.retainerStatus||'inactive'} 
                      onChange={(e) => {
                        const newStatus = e.target.value;
                        let updatedForm = {...form, retainerStatus: newStatus};
                        
                        // Auto-calculate months paid when status is active
                        if (newStatus === 'active' && form.retainerStartDate) {
                          const startDate = new Date(form.retainerStartDate);
                          const today = new Date();
                          const monthsDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
                          const calculatedMonths = Math.max(0, Math.min(monthsDiff, form.retainerTotalMonths || 12));
                          updatedForm.retainerPaidMonths = calculatedMonths;
                        }
                        
                        setForm(updatedForm);
                      }} 
                      className="w-full px-3 py-2 border rounded-lg"
                    >
                      <option value="inactive">Inactive</option>
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="stopped">Stopped</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Months Paid (Auto-calculated)</label>
                    <div className="px-3 py-2 border rounded-lg bg-slate-100 text-slate-700 font-medium">
                      {(() => {
                        if (form.retainerStatus === 'active' && form.retainerStartDate) {
                          const startDate = new Date(form.retainerStartDate);
                          const today = new Date();
                          const monthsDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
                          const calculatedMonths = Math.max(0, Math.min(monthsDiff, form.retainerTotalMonths || 12));
                          return `${calculatedMonths} month${calculatedMonths !== 1 ? 's' : ''}`;
                        }
                        return form.retainerPaidMonths || 0;
                      })()} / {form.retainerTotalMonths || 12} months
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {form.retainerStatus === 'active' && form.retainerStartDate 
                        ? 'Automatically calculated from start date' 
                        : 'Set status to Active and start date to auto-calculate'}
                    </p>
                  </div>

                  {form.retainerMonthlyAmount > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="text-sm font-medium text-blue-900 mb-2">Retainer Summary</div>
                      <div className="space-y-1 text-sm">
                        {(() => {
                          // Calculate months active from start date
                          let monthsActive = 0;
                          if (form.retainerStatus === 'active' && form.retainerStartDate) {
                            const startDate = new Date(form.retainerStartDate);
                            const today = new Date();
                            const monthsDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
                            monthsActive = Math.max(0, Math.min(monthsDiff, form.retainerTotalMonths || 12));
                          } else if (form.retainerPaidMonths) {
                            monthsActive = form.retainerPaidMonths;
                          }
                          
                          const totalRetainer = (form.retainerMonthlyAmount||0) * (form.retainerTotalMonths||12);
                          const paidSoFar = (form.retainerMonthlyAmount||0) * monthsActive;
                          const remaining = totalRetainer - paidSoFar;
                          
                          return (
                            <>
                              <div className="flex justify-between">
                                <span className="text-slate-600">Total Retainer:</span>
                                <span className="font-bold">{fmtCurr(totalRetainer)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-600">Paid So Far ({monthsActive} months):</span>
                                <span className="font-medium">{fmtCurr(paidSoFar)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-600">Remaining:</span>
                                <span className="font-medium">{fmtCurr(remaining)}</span>
                              </div>
                              <div className="flex justify-between pt-2 border-t border-blue-300">
                                <span className="text-slate-700 font-semibold">Total Project Budget:</span>
                                <span className="font-bold text-blue-700">{fmtCurr((parseFloat(form.budget)||0) + totalRetainer)}</span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Standard Budget Allocation Table</h4>
                <p className="text-sm text-slate-600 mb-3">Assign percentage of base budget to each category (excluding CC retainer). Total should equal 100%.</p>
                
                <div className="space-y-2 mb-3 max-h-80 overflow-y-auto border rounded-lg p-2" style={{WebkitOverflowScrolling: 'touch'}}>
                  {(() => {
                    const standardCategories = [
                      { key: 'advance', name: 'Advance' },
                      { key: 'cd_ad', name: 'CD AD' },
                      { key: 'cd_id', name: 'CD ID' },
                      { key: 'sd_ad', name: 'SD AD' },
                      { key: 'sd_id', name: 'SD ID' },
                      { key: 'dd_ad', name: 'DD AD' },
                      { key: 'dd_id', name: 'DD ID' },
                      { key: 'aoc_ad', name: 'AoC AD' },
                      { key: 'aoc_id', name: 'AoC ID' },
                      { key: 'td_ad', name: 'TD AD' },
                      { key: 'td_id', name: 'TD ID' },
                      { key: 'gfc1', name: 'GFC 1' },
                      { key: 'gfc2', name: 'GFC 2' },
                      { key: 'gfc3', name: 'GFC 3' },
                      { key: 'completion', name: 'Completion' },
                      { key: 'cc', name: 'CC (Construction Coordination)' }
                    ];

                    const budgetAllocation = form.budgetAllocation || {};

                    return standardCategories.map((category, index) => {
                      const percentage = budgetAllocation[category.key] || 0;
                      return (
                        <div key={category.key} className="flex items-center gap-3 py-1 hover:bg-slate-50 px-2 rounded">
                          <span className="text-xs text-slate-500 w-6">{index + 1}.</span>
                          <label className="flex-1 font-medium text-sm">{category.name}</label>
                          <div className="flex items-center gap-2">
                            <input 
                              type="number" 
                              min="0" 
                              max="100" 
                              step="0.1"
                              value={percentage}
                              onChange={(e) => {
                                const newBudgetAllocation = {...budgetAllocation};
                                const val = parseFloat(e.target.value) || 0;
                                newBudgetAllocation[category.key] = val;
                                setForm({...form, budgetAllocation: newBudgetAllocation});
                              }}
                              className="w-20 px-2 py-1 border rounded text-right text-sm"
                            />
                            <span className="text-sm text-slate-600 w-8">%</span>
                            <span className="text-sm text-slate-700 font-medium w-28 text-right">
                              {fmtCurr((form.budget || 0) * percentage / 100)}
                            </span>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Total Allocation:</span>
                    <div className="flex items-center gap-3">
                      <span className={`font-bold ${
                        Object.values(form.budgetAllocation || {}).reduce((sum, val) => sum + val, 0) === 100 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {Object.values(form.budgetAllocation || {}).reduce((sum, val) => sum + val, 0).toFixed(1)}%
                      </span>
                      <span className="text-sm text-slate-700 font-medium">
                        {fmtCurr(Object.values(form.budgetAllocation || {}).reduce((sum, val, idx, arr) => {
                          return sum + ((form.budget || 0) * val / 100);
                        }, 0))}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {currentUser.role === 'admin' && (
                <div className="border-t pt-4 mb-8">
                  <label className="block text-sm font-medium mb-2">Assign Supervisors</label>
                  <p className="text-xs text-slate-500 mb-3">Select users who can manage this project</p>
                  <div className="space-y-2 border rounded-lg p-3">
                    {users.filter(u => u.role === 'supervisor' || u.role === 'admin').map(u => (
                      <label key={u.id} className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={(form.supervisors || []).includes(u.id)}
                          onChange={(e) => {
                            const currentSupervisors = form.supervisors || [];
                            if (e.target.checked) {
                              setForm({...form, supervisors: [...currentSupervisors, u.id]});
                            } else {
                              setForm({...form, supervisors: currentSupervisors.filter(id => id !== u.id)});
                            }
                          }}
                          className="w-4 h-4"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-sm">{u.name}</div>
                          <div className="text-xs text-slate-600">{u.email} • {u.role}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              </div>
            </div>
            <div className="p-4 pt-3 border-t bg-white rounded-b-lg shrink-0">
              <button onClick={() => {
                if(!form.projectName) {
                  setForm({errorMessage: 'Enter project name'});
                  setModal('importError');
                  return;
                }
                
                const totalAllocation = Object.values(form.budgetAllocation || {}).reduce((sum, val) => sum + val, 0);
                if (totalAllocation > 0 && Math.abs(totalAllocation - 100) > 0.01) {
                  setForm({errorMessage: `Budget allocation must equal 100% (currently ${totalAllocation.toFixed(1)}%)`});
                  setModal('importError');
                  return;
                }
                
                setProjects(projects.map(p => p.id === form.editProjectId ? {
                  ...p,
                  name: form.projectName,
                  clientId: parseInt(form.clientId) || p.clientId,
                  category: form.category || p.category || '',
                  color: form.color || p.color,
                  budget: parseFloat(form.budget) || p.budget,
                  supervisors: form.supervisors || p.supervisors || [],
                  budgetAllocation: form.budgetAllocation || {},
                  retainerConfig: {
                    monthlyAmount: parseFloat(form.retainerMonthlyAmount) || 0,
                    startDate: form.retainerStartDate || null,
                    totalMonths: parseInt(form.retainerTotalMonths) || 12,
                    status: form.retainerStatus || 'inactive',
                    paidMonths: parseInt(form.retainerPaidMonths) || 0
                  }
                } : p));
                setModal(null);
                setForm({});
              }} className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                Update Project
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === 'addClient' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Add Client</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Client Name" value={form.clientName||''} onChange={(e) => setForm({...form, clientName:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <input type="email" placeholder="Email" value={form.clientEmail||''} onChange={(e) => setForm({...form, clientEmail:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <button onClick={() => {
                if(!form.clientName) { alert('Enter client name'); return; }
                setClients([...clients, {id:Date.now(), name:form.clientName, email:form.clientEmail||''}]);
                setModal(null); 
                setForm({});
              }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Add Client</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'addTask' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Add Stage</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Stage Name</label>
                <input type="text" placeholder="e.g., CD AD, SD ID, GFC 1" value={form.taskName||''} onChange={(e) => setForm({...form, taskName:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
                <p className="text-xs text-slate-500 mt-1">Stages are independent and can be used across all projects</p>
              </div>
              <button onClick={() => {
                if(!form.taskName) { 
                  setForm({errorMessage: 'Enter stage name'});
                  setModal('importError');
                  return; 
                }
                setTasks([...tasks, {id:Date.now(), name:form.taskName}]);
                setModal(null); 
                setForm({});
              }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Add Stage</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'addAllocation' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Add Resource Allocation</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              {(() => {
                const user = users.find(u => u.id === form.allocUserId);
                const userTeam = teams.find(t => t.id === user?.teamId);
                return (
                  <>
                    {/* User Info */}
                    {user && (
                      <div className="bg-slate-50 rounded-lg p-3 flex items-center gap-3">
                        <div 
                          className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xs font-bold border-4 flex-shrink-0"
                          style={{ 
                            backgroundColor: roleColors[user.jobRole],
                            borderColor: userTeam?.color,
                            borderStyle: 'solid'
                          }}
                        >
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="font-semibold">{user.name}</div>
                          <div className="text-sm text-slate-600">{user.jobRole} - {userTeam?.name}</div>
                        </div>
                      </div>
                    )}

                    {/* Week Info */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="text-sm font-semibold text-blue-800">
                        Week: {formatWeek(form.allocWeekStart)}
                      </div>
                      <div className="text-xs text-blue-600 mt-1">
                        Current allocation: {getUserWeekAllocated(form.allocUserId, form.allocWeekStart)}h / 40h
                      </div>
                    </div>

                    {/* Project Selection */}
                    <div>
                      <label className="block text-sm font-medium mb-1">Project</label>
                      <select 
                        value={form.allocProjectId||''} 
                        onChange={(e) => setForm({...form, allocProjectId:parseInt(e.target.value)})} 
                        className="w-full px-3 py-2 border rounded-lg"
                      >
                        <option value="">Select Project</option>
                        {getSortedProjects().map(p => {
                          const client = clients.find(c => c.id === p.clientId);
                          return (
                            <option key={p.id} value={p.id}>
                              {p.name} {client ? `- ${client.name}` : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Hours */}
                    <div>
                      <label className="block text-sm font-medium mb-1">Allocated Hours</label>
                      <input 
                        type="number" 
                        min="0" 
                        max="40"
                        step="0.5"
                        placeholder="8" 
                        value={form.allocHours||''} 
                        onChange={(e) => setForm({...form, allocHours:e.target.value})} 
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-sm font-medium mb-1">Notes (optional)</label>
                      <textarea 
                        value={form.allocNotes||''} 
                        onChange={(e) => setForm({...form, allocNotes:e.target.value})} 
                        className="w-full px-3 py-2 border rounded-lg"
                        rows="2"
                        placeholder="Special considerations..."
                      />
                    </div>

                    {/* Warning if over-allocated */}
                    {form.allocHours && (
                      (() => {
                        const currentAlloc = getUserWeekAllocated(form.allocUserId, form.allocWeekStart);
                        const newTotal = currentAlloc + parseFloat(form.allocHours);
                        if (newTotal > 40) {
                          return (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                              <p className="text-sm text-red-800 font-semibold">
                                ⚠️ Over-allocation Warning
                              </p>
                              <p className="text-xs text-red-700 mt-1">
                                This will allocate {newTotal}h / 40h ({((newTotal/40)*100).toFixed(0)}%)
                              </p>
                            </div>
                          );
                        }
                        return null;
                      })()
                    )}

                    <button onClick={() => {
                      if(!form.allocProjectId || !form.allocHours) { 
                        alert('Select project and enter hours'); 
                        return; 
                      }

                      const newAllocation = {
                        id: Date.now(),
                        userId: form.allocUserId,
                        projectId: form.allocProjectId,
                        weekStart: form.allocWeekStart,
                        allocatedHours: parseFloat(form.allocHours),
                        notes: form.allocNotes || ''
                      };

                      setAllocations(prev => [...prev, newAllocation]);
                      setModal(null);
                      setForm({});
                    }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">
                      Add Allocation
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {modal === 'editAllocation' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Edit Resource Allocation</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              {(() => {
                const user = users.find(u => u.id === form.allocUserId);
                const userTeam = teams.find(t => t.id === user?.teamId);
                const currentProject = projects.find(p => p.id === form.allocProjectId);
                
                return (
                  <>
                    {/* User Info */}
                    {user && (
                      <div className="bg-slate-50 rounded-lg p-3 flex items-center gap-3">
                        <div 
                          className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xs font-bold border-4 flex-shrink-0"
                          style={{ 
                            backgroundColor: roleColors[user.jobRole],
                            borderColor: userTeam?.color,
                            borderStyle: 'solid'
                          }}
                        >
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="font-semibold">{user.name}</div>
                          <div className="text-sm text-slate-600">{user.jobRole} - {userTeam?.name}</div>
                        </div>
                      </div>
                    )}

                    {/* Week Info */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="text-sm font-semibold text-blue-800">
                        Week: {formatWeek(form.allocWeekStart)}
                      </div>
                      <div className="text-xs text-blue-600 mt-1">
                        Current allocation: {getUserWeekAllocated(form.allocUserId, form.allocWeekStart)}h / 40h
                      </div>
                    </div>

                    {/* Project Selection */}
                    <div>
                      <label className="block text-sm font-medium mb-1">Project</label>
                      <select 
                        value={form.allocProjectId||''} 
                        onChange={(e) => setForm({...form, allocProjectId:parseInt(e.target.value)})} 
                        className="w-full px-3 py-2 border rounded-lg"
                      >
                        <option value="">Select Project</option>
                        {getSortedProjects().map(p => {
                          const client = clients.find(c => c.id === p.clientId);
                          return (
                            <option key={p.id} value={p.id}>
                              {p.name} {client ? `- ${client.name}` : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Hours */}
                    <div>
                      <label className="block text-sm font-medium mb-1">Allocated Hours</label>
                      <input 
                        type="number" 
                        min="0" 
                        max="40"
                        step="0.5"
                        placeholder="8" 
                        value={form.allocHours||''} 
                        onChange={(e) => setForm({...form, allocHours:e.target.value})} 
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-sm font-medium mb-1">Notes (optional)</label>
                      <textarea 
                        value={form.allocNotes||''} 
                        onChange={(e) => setForm({...form, allocNotes:e.target.value})} 
                        className="w-full px-3 py-2 border rounded-lg"
                        rows="2"
                        placeholder="Special considerations..."
                      />
                    </div>

                    {/* Warning if over-allocated */}
                    {form.allocHours && (
                      (() => {
                        const originalAlloc = allocations.find(a => a.id === form.editAllocId);
                        const currentAlloc = getUserWeekAllocated(form.allocUserId, form.allocWeekStart) - (originalAlloc?.allocatedHours || 0);
                        const newTotal = currentAlloc + parseFloat(form.allocHours);
                        if (newTotal > 40) {
                          return (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                              <p className="text-sm text-red-800 font-semibold">
                                ⚠️ Over-allocation Warning
                              </p>
                              <p className="text-xs text-red-700 mt-1">
                                This will allocate {newTotal}h / 40h ({((newTotal/40)*100).toFixed(0)}%)
                              </p>
                            </div>
                          );
                        }
                        return null;
                      })()
                    )}

                    <div className="flex gap-2">
                      <button 
                        type="button"
                        onClick={() => {
                        if(!form.allocProjectId || !form.allocHours) { 
                          alert('Select project and enter hours'); 
                          return; 
                        }

                        setAllocations(prev => prev.map(a => a.id === form.editAllocId ? {
                          ...a,
                          projectId: form.allocProjectId,
                          allocatedHours: parseFloat(form.allocHours),
                          notes: form.allocNotes || ''
                        } : a));
                        
                        setModal(null);
                        setForm({});
                      }} className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-medium">
                        Update Allocation
                      </button>

                      <button 
                        type="button"
                        onClick={() => {
                          setForm({
                            ...form,
                            confirmDeleteAllocId: form.editAllocId,
                            confirmDeleteProject: currentProject?.name,
                            confirmDeleteHours: form.allocHours
                          });
                          setModal('confirmDeleteAllocation');
                        }} 
                        className="px-4 bg-red-600 text-white py-2 rounded-lg font-medium hover:bg-red-700"
                      >
                        <Trash2 className="w-4 h-4"/>
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {modal === 'confirmDeleteAllocation' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-red-600">Confirm Delete Allocation</h3>
              <button onClick={() => {setModal('editAllocation');}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="mb-6">
              <p className="text-slate-700 mb-3">
                Are you sure you want to delete this allocation?
              </p>
              <div className="bg-slate-50 rounded-lg p-3 space-y-1">
                <div className="text-sm"><strong>Project:</strong> {form.confirmDeleteProject}</div>
                <div className="text-sm"><strong>Hours:</strong> {form.confirmDeleteHours}h</div>
              </div>
              <p className="text-sm text-red-600 font-medium mt-3">
                ⚠️ This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => {setModal('editAllocation');}} 
                className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  const allocId = form.confirmDeleteAllocId;
                  setAllocations(prev => prev.filter(a => a.id !== allocId));
                  setModal(null);
                  setForm({});
                }} 
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
              >
                Delete Allocation
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === 'addTeam' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Add Team</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Team Name</label>
                <input 
                  type="text" 
                  placeholder="e.g., Design Team" 
                  value={form.teamName||''} 
                  onChange={(e) => setForm({...form, teamName:e.target.value})} 
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Team Outline Color (user circles in Resources)</label>
                <div className="flex gap-2 items-center mb-2">
                  <input 
                    type="color" 
                    value={form.teamColor || brioColors.teams[0]} 
                    onChange={(e) => setForm({...form, teamColor:e.target.value})} 
                    className="w-20 h-10 rounded-lg"
                  />
                  <span className="text-xs text-slate-600">Desaturated colors recommended</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {brioColors.teams.map((color, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setForm({...form, teamColor: color})}
                      className="w-8 h-8 rounded border-2 transition-all"
                      style={{ 
                        backgroundColor: color,
                        borderColor: form.teamColor === color ? '#000000' : '#d1d5db'
                      }}
                      title={`Preset ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Team Supervisors</label>
                <div className="space-y-2 max-h-40 overflow-y-auto border rounded-lg p-2">
                  {users.filter(u => u.role === 'admin' || u.role === 'supervisor').map(u => (
                    <label key={u.id} className="flex items-center gap-2 text-sm">
                      <input 
                        type="checkbox" 
                        checked={(form.teamSupervisors || []).includes(u.id)}
                        onChange={(e) => {
                          const current = form.teamSupervisors || [];
                          setForm({
                            ...form, 
                            teamSupervisors: e.target.checked 
                              ? [...current, u.id]
                              : current.filter(id => id !== u.id)
                          });
                        }}
                        className="w-4 h-4"
                      />
                      {u.name} ({u.role})
                    </label>
                  ))}
                </div>
              </div>

              <button onClick={() => {
                if(!form.teamName) { 
                  alert('Enter team name'); 
                  return; 
                }
                const newTeam = {
                  id: Date.now(),
                  name: form.teamName,
                  color: form.teamColor || brioColors.teams[0],
                  outlineColor: form.teamColor || brioColors.teams[0],
                  supervisorIds: form.teamSupervisors || [],
                  memberIds: []
                };
                setTeams([...teams, newTeam]);
                setModal(null); 
                setForm({});
              }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Create Team</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'editTeam' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Edit Team</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Team Name</label>
                <input 
                  type="text" 
                  value={form.teamName||''} 
                  onChange={(e) => setForm({...form, teamName:e.target.value})} 
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Team Outline Color (user circles in Resources)</label>
                <div className="flex items-center gap-3 mb-2">
                  <input 
                    type="color" 
                    value={form.teamColor || brioColors.teams[0]} 
                    onChange={(e) => setForm({...form, teamColor:e.target.value})} 
                    className="h-10 w-20 rounded-lg"
                  />
                  <div 
                    className="w-8 h-8 rounded-full"
                    style={{ 
                      backgroundColor: '#8A7040',
                      border: `4px solid ${form.teamColor || brioColors.teams[0]}`
                    }}
                    title="Preview: ochre role fill with team outline"
                  />
                  <span className="text-xs text-slate-600">Preview with role color</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {brioColors.teams.map((color, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setForm({...form, teamColor: color})}
                      className="w-8 h-8 rounded border-2 transition-all"
                      style={{ 
                        backgroundColor: color,
                        borderColor: form.teamColor === color ? '#000000' : '#d1d5db'
                      }}
                      title={`Preset ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Team Supervisors</label>
                <div className="space-y-2 max-h-40 overflow-y-auto border rounded-lg p-3 bg-slate-50">
                  {users.filter(u => u.role === 'admin' || u.role === 'supervisor').map(u => (
                    <label key={u.id} className="flex items-center gap-2 text-sm hover:bg-white p-2 rounded cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={(form.teamSupervisors || []).includes(u.id)}
                        onChange={(e) => {
                          const current = form.teamSupervisors || [];
                          setForm({
                            ...form, 
                            teamSupervisors: e.target.checked 
                              ? [...current, u.id]
                              : current.filter(id => id !== u.id)
                          });
                        }}
                        className="w-4 h-4"
                      />
                      <span className="font-medium">{u.name}</span>
                      <span className="text-slate-500">({u.role})</span>
                    </label>
                  ))}
                  {users.filter(u => u.role === 'admin' || u.role === 'supervisor').length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-2">No admins or supervisors available</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Team Members</label>
                <div className="mb-2 text-xs text-slate-600 bg-blue-50 border border-blue-200 rounded p-2">
                  💡 Select users to add them to this team. Members are displayed with the team's outline in resource views.
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto border rounded-lg p-3">
                  {users.sort((a, b) => a.name.localeCompare(b.name)).map(u => {
                    const isChecked = (form.teamMembers || []).includes(u.id);
                    const userTeam = teams.find(t => t.id === u.teamId);
                    
                    return (
                      <label 
                        key={u.id} 
                        className={`flex items-center gap-3 text-sm p-2 rounded cursor-pointer transition-colors ${
                          isChecked ? 'bg-blue-50 border border-blue-200' : 'hover:bg-slate-50'
                        }`}
                      >
                        <input 
                          type="checkbox" 
                          checked={isChecked}
                          onChange={(e) => {
                            const current = form.teamMembers || [];
                            setForm({
                              ...form, 
                              teamMembers: e.target.checked 
                                ? [...current, u.id]
                                : current.filter(id => id !== u.id)
                            });
                          }}
                          className="w-4 h-4"
                        />
                        
                        {/* Visual Marker */}
                        {u.jobRole && (
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 flex-shrink-0"
                            style={{ 
                              backgroundColor: roleColors[u.jobRole],
                              borderColor: isChecked ? (form.teamColor || '#3b82f6') : (userTeam?.color || '#cbd5e1'),
                              borderStyle: 'solid'
                            }}
                          >
                            {u.name.split(' ').map(n => n[0]).join('')}
                          </div>
                        )}
                        
                        <div className="flex-1">
                          <div className="font-medium">{u.name}</div>
                          <div className="text-xs text-slate-600">
                            {u.jobRole || 'No role'} {u.jobLevel !== undefined ? `- L${u.jobLevel}` : ''}
                            {userTeam && !isChecked && (
                              <span className="ml-2 text-amber-600">• Currently in {userTeam.name}</span>
                            )}
                          </div>
                        </div>
                        
                        {u.role === 'admin' && (
                          <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded">Admin</span>
                        )}
                        {u.role === 'supervisor' && (
                          <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">Supervisor</span>
                        )}
                      </label>
                    );
                  })}
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  {(form.teamMembers || []).length} member(s) selected
                </div>
                
                {/* Show additions and removals */}
                {(() => {
                  const currentMembers = users.filter(u => u.teamId === form.editTeamId).map(u => u.id);
                  const selectedMembers = form.teamMembers || [];
                  const additions = selectedMembers.filter(id => !currentMembers.includes(id));
                  const removals = currentMembers.filter(id => !selectedMembers.includes(id));
                  
                  if (additions.length > 0 || removals.length > 0) {
                    return (
                      <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                        {additions.length > 0 && (
                          <div className="mb-2">
                            <span className="font-semibold text-green-700">➕ Adding:</span>
                            <div className="mt-1 space-y-1">
                              {additions.map(id => {
                                const user = users.find(u => u.id === id);
                                return user ? (
                                  <div key={id} className="text-green-600">• {user.name}</div>
                                ) : null;
                              })}
                            </div>
                          </div>
                        )}
                        {removals.length > 0 && (
                          <div>
                            <span className="font-semibold text-red-700">➖ Removing:</span>
                            <div className="mt-1 space-y-1">
                              {removals.map(id => {
                                const user = users.find(u => u.id === id);
                                return user ? (
                                  <div key={id} className="text-red-600">• {user.name}</div>
                                ) : null;
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                })()}
              </div>

              <button onClick={() => {
                if(!form.teamName) { 
                  alert('Enter team name'); 
                  return; 
                }
                
                const selectedMembers = form.teamMembers || [];
                
                // Update team
                setTeams(teams.map(t => t.id === form.editTeamId ? {
                  ...t,
                  name: form.teamName,
                  color: form.teamColor,
                  outlineColor: form.teamColor,
                  supervisorIds: form.teamSupervisors || [],
                  memberIds: selectedMembers
                } : t));
                
                // Update users' teamId
                setUsers(users.map(u => {
                  if (selectedMembers.includes(u.id)) {
                    // Add user to this team
                    return {...u, teamId: form.editTeamId};
                  } else if (u.teamId === form.editTeamId) {
                    // Remove user from this team
                    return {...u, teamId: null};
                  }
                  return u;
                }));
                
                setModal(null); 
                setForm({});
              }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Update Team</button>

              <button onClick={() => {
                if(confirm(`Delete team "${form.teamName}"? Users will remain but lose team assignment.`)) {
                  // Remove team
                  setTeams(teams.filter(t => t.id !== form.editTeamId));
                  // Unassign users from this team
                  setUsers(users.map(u => u.teamId === form.editTeamId ? {...u, teamId: null} : u));
                  setModal(null);
                  setForm({});
                }
              }} className="w-full bg-red-600 text-white py-2 rounded-lg font-medium">Delete Team</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'addUser' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Add Team Member</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Full Name" value={form.userName||''} onChange={(e) => setForm({...form, userName:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <input type="email" placeholder="Email" value={form.userEmail||''} onChange={(e) => setForm({...form, userEmail:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              
              <div>
                <label className="block text-sm font-medium mb-1">Team</label>
                <select value={form.userTeam||''} onChange={(e) => setForm({...form, userTeam:parseInt(e.target.value)||''})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="">Select Team</option>
                  {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Permission Role</label>
                <select value={form.userRole||'user'} onChange={(e) => setForm({...form, userRole:e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="user">User - Can log time</option>
                  <option value="supervisor">Supervisor - Can manage assigned projects</option>
                  <option value="admin">Admin - Full access</option>
                </select>
                {form.userRole === 'supervisor' && (
                  <p className="text-xs text-slate-500 mt-1">Assign projects to supervisors in the Edit Project dialog</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Job Role</label>
                <select 
                  value={form.jobRole||''} 
                  onChange={(e) => {
                    const newRole = e.target.value;
                    const level = form.jobLevel || 0;
                    const matrixData = getSalaryFromMatrix(newRole, level);
                    setForm({
                      ...form, 
                      jobRole: newRole,
                      costRate: matrixData.costRate,
                      markup: matrixData.markup
                    });
                  }} 
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select Job Role</option>
                  {jobRoles.map(jr => (
                    <option key={jr} value={jr}>{jr}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Level (0-20)</label>
                <select 
                  value={form.jobLevel !== undefined ? form.jobLevel : ''} 
                  onChange={(e) => {
                    const newLevel = parseInt(e.target.value);
                    const role = form.jobRole;
                    const matrixData = getSalaryFromMatrix(role, newLevel);
                    setForm({
                      ...form, 
                      jobLevel: newLevel,
                      costRate: matrixData.costRate,
                      markup: matrixData.markup
                    });
                  }} 
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select Level</option>
                  {Array.from({ length: 21 }, (_, i) => (
                    <option key={i} value={i}>Level {i}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Cost Rate (₹/hour)</label>
                <input 
                  type="number" 
                  step="1" 
                  placeholder="500" 
                  value={form.costRate||''} 
                  onChange={(e) => setForm({...form, costRate:e.target.value})} 
                  className="w-full px-3 py-2 border rounded-lg"
                  disabled={form.jobRole && form.jobLevel !== undefined}
                />
                {form.jobRole && form.jobLevel !== undefined && (
                  <p className="text-xs text-slate-500 mt-1">Auto-calculated from salary matrix. Change job role/level to adjust.</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Markup (%)</label>
                <input 
                  type="number" 
                  step="1" 
                  placeholder="88" 
                  value={form.markup||''} 
                  onChange={(e) => setForm({...form, markup:e.target.value})} 
                  className="w-full px-3 py-2 border rounded-lg"
                  disabled={form.jobRole && form.jobLevel !== undefined}
                />
              </div>
              {form.costRate && form.markup && (
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                  <div className="text-sm text-slate-600">Revenue Rate</div>
                  <div className="text-lg font-bold text-blue-600">
                    ₹{Math.round(parseFloat(form.costRate)*(1+parseFloat(form.markup)/100))}/h
                  </div>
                </div>
              )}
              <button onClick={() => {
                if(!form.userName || !form.userEmail || !form.costRate || !form.markup) { 
                  alert('Fill all fields'); 
                  return; 
                }
                const newUser = {
                  id:Date.now(), 
                  name:form.userName, 
                  email:form.userEmail, 
                  role:form.userRole||'user',
                  jobRole: form.jobRole || null,
                  jobLevel: form.jobLevel !== undefined ? form.jobLevel : null,
                  teamId: form.userTeam || null,
                  costRate:parseFloat(form.costRate),
                  markup:parseFloat(form.markup),
                  contractedHours: parseInt(form.contractedHours) || 176
                };
                setUsers([...users, newUser]);
                
                // Update team memberIds if team selected
                if (form.userTeam) {
                  setTeams(teams.map(t => t.id === form.userTeam ? {
                    ...t,
                    memberIds: [...(t.memberIds || []), newUser.id]
                  } : t));
                }
                
                // Create rate history entry for this user
                if (form.jobRole && form.jobLevel !== undefined) {
                  const now = new Date();
                  const effectiveMonth = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
                  setRateHistory([...rateHistory, {
                    id: Date.now() + 1,
                    userId: newUser.id,
                    costRate: parseFloat(form.costRate),
                    markup: parseFloat(form.markup),
                    effectiveMonth: effectiveMonth
                  }]);
                }
                
                setModal(null); 
                setForm({});
              }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Add User</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'editUser' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Edit Team Member</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <input type="text" placeholder="Full Name" value={form.userName||''} onChange={(e) => setForm({...form, userName:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <input type="email" placeholder="Email" value={form.userEmail||''} onChange={(e) => setForm({...form, userEmail:e.target.value})} className="w-full px-3 py-2 border rounded-lg"/>
              <div>
                <label className="block text-sm font-medium mb-1">Permission Role</label>
                <select value={form.userRole||'user'} onChange={(e) => setForm({...form, userRole:e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                  <option value="user">User - Can log time</option>
                  <option value="supervisor">Supervisor - Can manage assigned projects</option>
                  <option value="admin">Admin - Full access</option>
                </select>
                {form.userRole === 'supervisor' && (
                  <p className="text-xs text-slate-500 mt-1">Assign projects to supervisors in the Edit Project dialog</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Team Group</label>
                <select 
                  value={form.teamId || ''} 
                  onChange={(e) => setForm({...form, teamId: e.target.value ? parseInt(e.target.value) : null})} 
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">No Team Assigned</option>
                  {teams.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-500 mt-1">Assign user to a team for organization and reporting</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Job Role</label>
                <select 
                  value={form.jobRole||''} 
                  onChange={(e) => {
                    const newRole = e.target.value;
                    const level = form.jobLevel !== undefined ? form.jobLevel : 0;
                    const matrixData = getSalaryFromMatrix(newRole, level);
                    setForm({
                      ...form, 
                      jobRole: newRole,
                      costRate: matrixData.costRate,
                      markup: matrixData.markup
                    });
                  }} 
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select Job Role</option>
                  {jobRoles.map(jr => (
                    <option key={jr} value={jr}>{jr}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Level (0-20)</label>
                <select 
                  value={form.jobLevel !== undefined ? form.jobLevel : ''} 
                  onChange={(e) => {
                    const newLevel = parseInt(e.target.value);
                    const role = form.jobRole;
                    const matrixData = getSalaryFromMatrix(role, newLevel);
                    setForm({
                      ...form, 
                      jobLevel: newLevel,
                      costRate: matrixData.costRate,
                      markup: matrixData.markup
                    });
                  }} 
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select Level</option>
                  {Array.from({ length: 21 }, (_, i) => (
                    <option key={i} value={i}>Level {i}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-500 mt-1">Changing level creates automatic rate history entry</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Monthly Salary (₹)</label>
                <input 
                  type="number" 
                  step="1" 
                  value={form.costRate||''} 
                  onChange={(e) => setForm({...form, costRate:e.target.value})} 
                  className="w-full px-3 py-2 border rounded-lg"
                  disabled={form.jobRole && form.jobLevel !== undefined}
                />
                {form.jobRole && form.jobLevel !== undefined ? (
                  <p className="text-xs text-slate-500 mt-1">Auto-calculated from salary matrix</p>
                ) : (
                  <p className="text-xs text-slate-500 mt-1">To update salary with history, use the Rates page</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Contracted Hours (per month)</label>
                <input 
                  type="number" 
                  value={form.contractedHours || 176} 
                  onChange={(e) => setForm({...form, contractedHours: parseInt(e.target.value) || 176})} 
                  className="w-full px-3 py-2 border rounded-lg"
                  step="1"
                  min="1"
                  max="300"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Monthly contracted work hours (affects hourly rate calculation and variance tracking)
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Salary Markup Factor</label>
                <input 
                  type="text" 
                  value={(() => {
                    const currentYear = new Date().getFullYear();
                    const factor = getEffectiveSalaryMarkup(currentYear);
                    const isManual = settings.manualSalaryMarkup?.[currentYear];
                    return factor.toFixed(3) + '× ' + (isManual ? '(Manual)' : '(Calculated)');
                  })()}
                  className="w-full px-3 py-2 border rounded-lg bg-slate-100 cursor-not-allowed"
                  disabled={true}
                />
                <p className="text-xs text-slate-500 mt-1">Set office-wide in Accounting page (applies to all employees equally)</p>
              </div>
              
              {/* QUARTERLY BONUS SECTION */}
              <div className="border-t pt-4 mt-4">
                <div className="mb-3">
                  <label className="block text-sm font-medium mb-2">💰 Quarterly Bonuses</label>
                  <p className="text-xs text-slate-500 mb-3">
                    Enter bonus amounts for each quarter. These are added to the internal cost rate calculation.
                  </p>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <label className="text-sm font-medium">Year:</label>
                    <select
                      value={form.bonusYear || new Date().getFullYear()}
                      onChange={(e) => {
                        const year = parseInt(e.target.value);
                        const user = users.find(u => u.id === form.editUserId);
                        const yearBonuses = user?.bonuses?.[year] || { q1: 0, q2: 0, q3: 0, q4: 0 };
                        setForm({
                          ...form, 
                          bonusYear: year,
                          bonusQ1: yearBonuses.q1 || '',
                          bonusQ2: yearBonuses.q2 || '',
                          bonusQ3: yearBonuses.q3 || '',
                          bonusQ4: yearBonuses.q4 || ''
                        });
                      }}
                      className="px-3 py-1 border rounded-lg text-sm"
                    >
                      {Array.from({ length: 10 }, (_, i) => {
                        const year = new Date().getFullYear() - 2 + i;
                        return <option key={year} value={year}>{year}</option>;
                      })}
                    </select>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">Q1 Bonus (₹)</label>
                      <input
                        type="number"
                        value={form.bonusQ1 !== undefined ? form.bonusQ1 : ''}
                        onChange={(e) => setForm({...form, bonusQ1: e.target.value})}
                        placeholder="0"
                        className="w-full px-3 py-2 border rounded-lg text-sm"
                        step="100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Q2 Bonus (₹)</label>
                      <input
                        type="number"
                        value={form.bonusQ2 !== undefined ? form.bonusQ2 : ''}
                        onChange={(e) => setForm({...form, bonusQ2: e.target.value})}
                        placeholder="0"
                        className="w-full px-3 py-2 border rounded-lg text-sm"
                        step="100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Q3 Bonus (₹)</label>
                      <input
                        type="number"
                        value={form.bonusQ3 !== undefined ? form.bonusQ3 : ''}
                        onChange={(e) => setForm({...form, bonusQ3: e.target.value})}
                        placeholder="0"
                        className="w-full px-3 py-2 border rounded-lg text-sm"
                        step="100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Q4 Bonus (₹)</label>
                      <input
                        type="number"
                        value={form.bonusQ4 !== undefined ? form.bonusQ4 : ''}
                        onChange={(e) => setForm({...form, bonusQ4: e.target.value})}
                        placeholder="0"
                        className="w-full px-3 py-2 border rounded-lg text-sm"
                        step="100"
                      />
                    </div>
                  </div>
                  
                  {/* Bonus Summary */}
                  {(() => {
                    const q1 = parseFloat(form.bonusQ1) || 0;
                    const q2 = parseFloat(form.bonusQ2) || 0;
                    const q3 = parseFloat(form.bonusQ3) || 0;
                    const q4 = parseFloat(form.bonusQ4) || 0;
                    const total = q1 + q2 + q3 + q4;
                    const monthly = total / 12;
                    
                    if (total > 0) {
                      return (
                        <div className="bg-green-50 border border-green-200 p-3 rounded-lg mt-3 text-sm">
                          <div className="font-semibold text-green-800 mb-1">
                            Total Annual Bonus: ₹{total.toLocaleString()}
                          </div>
                          <div className="text-slate-700 text-xs">
                            Monthly equivalent: ₹{Math.round(monthly).toLocaleString()} (₹{total.toLocaleString()} ÷ 12)
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
              
              {/* SALARY REVISION SECTION */}
              <div className="border-t pt-4 mt-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isRevising || false}
                      onChange={(e) => setForm({...form, isRevising: e.target.checked})}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-medium">Record Salary Revision</span>
                  </label>
                </div>
                
                {form.isRevising && (
                  <div className="space-y-3 bg-slate-50 p-3 rounded-lg">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-medium mb-1">Effective Month</label>
                        <input
                          type="month"
                          value={form.revisionMonth || ''}
                          onChange={(e) => setForm({...form, revisionMonth: e.target.value})}
                          className="w-full px-2 py-1 border rounded text-sm"
                          min="2020-01"
                          max={`${new Date().getFullYear() + 10}-12`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">New Salary (₹)</label>
                        <input
                          type="number"
                          value={form.newSalary || ''}
                          onChange={(e) => setForm({...form, newSalary: e.target.value})}
                          className="w-full px-2 py-1 border rounded text-sm"
                          step="100"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium mb-1">Reason</label>
                      <input
                        type="text"
                        value={form.revisionReason || ''}
                        onChange={(e) => setForm({...form, revisionReason: e.target.value})}
                        placeholder="e.g., Annual increment, Promotion"
                        className="w-full px-2 py-1 border rounded text-sm"
                      />
                    </div>
                    
                    {form.newSalary && form.costRate && (
                      <div className="bg-blue-50 border border-blue-200 p-2 rounded text-xs">
                        <div className="font-semibold text-blue-800">Preview:</div>
                        <div className="text-slate-700">
                          Change: ₹{parseInt(form.costRate).toLocaleString()} → ₹{parseInt(form.newSalary).toLocaleString()}
                          <span className={`ml-2 font-semibold ${(form.newSalary - form.costRate) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            ({(form.newSalary - form.costRate) >= 0 ? '+' : ''}
                            {(((form.newSalary - form.costRate) / form.costRate) * 100).toFixed(1)}%)
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Show existing salary history */}
                {(() => {
                  const user = users.find(u => u.id === form.editUserId);
                  if (user?.salaryHistory && user.salaryHistory.length > 0) {
                    return (
                      <details className="mt-3">
                        <summary className="text-xs font-medium text-slate-600 cursor-pointer hover:text-slate-800">
                          📜 View Salary History ({user.salaryHistory.length} revisions)
                        </summary>
                        <div className="mt-2 space-y-1 pl-3 border-l-2 border-slate-200">
                          {user.salaryHistory.sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate)).map((h, idx) => (
                            <div key={idx} className="text-xs text-slate-600 py-1">
                              <span className="font-medium">{h.effectiveDate}</span>: ₹{h.salary.toLocaleString()}
                              {h.reason && <span className="text-slate-500"> - {h.reason}</span>}
                            </div>
                          ))}
                        </div>
                      </details>
                    );
                  }
                  return null;
                })()}
              </div>
              
              {form.costRate && (
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                  <div className="text-sm text-slate-600 mb-1">Internal Cost Rate (for profitability)</div>
                  <div className="text-lg font-bold text-blue-600">
                    {(() => {
                      const currentYear = new Date().getFullYear();
                      const factor = getEffectiveSalaryMarkup(currentYear);
                      const monthlySalary = parseFloat(form.costRate) || 0;
                      const contractedHours = parseInt(form.contractedHours) || 176;
                      
                      // Calculate bonus impact
                      const bonusYear = form.bonusYear || currentYear;
                      const q1 = parseFloat(form.bonusQ1) || 0;
                      const q2 = parseFloat(form.bonusQ2) || 0;
                      const q3 = parseFloat(form.bonusQ3) || 0;
                      const q4 = parseFloat(form.bonusQ4) || 0;
                      const totalAnnualBonus = q1 + q2 + q3 + q4;
                      const monthlyBonusEquivalent = totalAnnualBonus / 12;
                      
                      // Formula: (Monthly Salary + Monthly Bonus) × Markup Factor ÷ Contracted Hours
                      const adjustedMonthlySalary = monthlySalary + monthlyBonusEquivalent;
                      const hourlyInternal = (adjustedMonthlySalary * factor) / contractedHours;
                      
                      return `₹${Math.round(hourlyInternal)}/h`;
                    })()}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    {(() => {
                      const currentYear = new Date().getFullYear();
                      const bonusYear = form.bonusYear || currentYear;
                      const q1 = parseFloat(form.bonusQ1) || 0;
                      const q2 = parseFloat(form.bonusQ2) || 0;
                      const q3 = parseFloat(form.bonusQ3) || 0;
                      const q4 = parseFloat(form.bonusQ4) || 0;
                      const totalAnnualBonus = q1 + q2 + q3 + q4;
                      const monthlyBonusEquivalent = totalAnnualBonus / 12;
                      
                      if (totalAnnualBonus > 0) {
                        return `(₹${form.costRate} + ₹${Math.round(monthlyBonusEquivalent)}) × ${getEffectiveSalaryMarkup(currentYear).toFixed(3)} ÷ ${form.contractedHours || 176}h`;
                      } else {
                        return `₹${form.costRate} × ${getEffectiveSalaryMarkup(currentYear).toFixed(3)} ÷ ${form.contractedHours || 176}h`;
                      }
                    })()}
                  </div>
                </div>
              )}
              <button onClick={() => {
                if(!form.userName || !form.userEmail || !form.costRate) { 
                  alert('Fill all required fields'); 
                  return; 
                }
                
                const originalUser = users.find(u => u.id === form.editUserId);
                const levelChanged = originalUser && (originalUser.jobLevel !== form.jobLevel || originalUser.jobRole !== form.jobRole);
                
                // Calculate current markup for storage (even though it's calculated office-wide)
                const currentYear = new Date().getFullYear();
                const salaryMarkupFactor = calculateSalaryMarkupFactor(currentYear);
                
                // Handle salary revision if requested
                let newSalaryHistory = originalUser?.salaryHistory || [];
                let finalSalary = parseFloat(form.costRate);
                
                if (form.isRevising && form.revisionMonth && form.newSalary) {
                  // Create new salary history entry
                  const revisionEntry = {
                    effectiveDate: form.revisionMonth,
                    salary: parseFloat(form.newSalary),
                    reason: form.revisionReason || 'Salary revision',
                    createdAt: new Date().toISOString()
                  };
                  
                  newSalaryHistory = [...newSalaryHistory, revisionEntry];
                  // Sort by effectiveDate
                  newSalaryHistory.sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate));
                  
                  // Update the current salary to the new value
                  finalSalary = parseFloat(form.newSalary);
                }
                
                // Handle bonuses
                const bonusYear = form.bonusYear || currentYear;
                const updatedBonuses = {
                  ...(originalUser?.bonuses || {}),
                  [bonusYear]: {
                    q1: parseFloat(form.bonusQ1) || 0,
                    q2: parseFloat(form.bonusQ2) || 0,
                    q3: parseFloat(form.bonusQ3) || 0,
                    q4: parseFloat(form.bonusQ4) || 0
                  }
                };
                
                setUsers(users.map(u => u.id === form.editUserId ? {
                  ...u,
                  name:form.userName, 
                  email:form.userEmail, 
                  role:form.userRole,
                  jobRole: form.jobRole || null,
                  jobLevel: form.jobLevel !== undefined ? form.jobLevel : null,
                  costRate: finalSalary,
                  contractedHours: parseInt(form.contractedHours) || 176,
                  teamId: form.teamId || null,
                  salaryHistory: newSalaryHistory,
                  bonuses: updatedBonuses
                  // markup is no longer stored per user - it's calculated office-wide
                } : u));
                
                // Create rate history entry if job role/level changed
                if (levelChanged && form.jobRole && form.jobLevel !== undefined) {
                  const now = new Date();
                  const effectiveMonth = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
                  setRateHistory([...rateHistory, {
                    id: Date.now(),
                    userId: form.editUserId,
                    costRate: parseFloat(form.costRate),
                    markup: salaryMarkupFactor * 100 - 100, // Store as percentage for backwards compatibility
                    effectiveMonth: effectiveMonth
                  }]);
                }
                
                if (currentUser.id === form.editUserId) {
                  setCurrentUser({
                    ...currentUser,
                    name:form.userName,
                    email:form.userEmail,
                    role:form.userRole,
                    jobRole: form.jobRole,
                    jobLevel: form.jobLevel
                  });
                }
                setModal(null); 
                setForm({});
              }} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Update User</button>
              
              <button onClick={() => {
                setModal('confirmDeleteUser');
              }} className="w-full bg-red-600 text-white py-2 rounded-lg font-medium">Delete User</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Project Expense Modal */}

      {modal === 'confirmDelete' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-red-600">Confirm Delete</h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="mb-6">
              <p className="text-slate-700 mb-2">
                Are you sure you want to delete <strong>{selected.length}</strong> selected time {selected.length === 1 ? 'entry' : 'entries'}?
              </p>
              <p className="text-sm text-red-600">
                ⚠️ This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setModal(null)} 
                className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setTimeEntries(timeEntries.filter(e => !selected.includes(e.id)));
                  setSelected([]);
                  setModal(null);
                }} 
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === 'confirmDeleteUser' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-red-600">Confirm Delete User</h3>
              <button onClick={() => setModal('editUser')} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="mb-6">
              <p className="text-slate-700 mb-3">
                Are you sure you want to delete user <strong>{form.userName}</strong>?
              </p>
              <p className="text-sm text-slate-600 mb-2">This will permanently delete:</p>
              <ul className="text-sm text-slate-600 list-disc list-inside space-y-1 mb-3">
                <li>The user account</li>
                <li>All their time entries</li>
                <li>All their time off requests</li>
                <li>All their rate history</li>
                <li>All their repeating entries</li>
              </ul>
              <p className="text-sm text-red-600 font-medium">
                ⚠️ This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setModal('editUser')} 
                className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  const userId = form.editUserId;
                  
                  if (users.length <= 1) {
                    setModal('editUser');
                    return;
                  }
                  
                  if (currentUser.id === userId) {
                    const newUser = users.find(x => x.id !== userId);
                    if (newUser) {
                      setCurrentUser(newUser);
                      setFilters({...filters, userId: newUser.role === 'admin' ? 'all' : newUser.id});
                    }
                  }
                  
                  setUsers(users.filter(x => x.id !== userId));
                  setTimeEntries(timeEntries.filter(e => e.userId !== userId));
                  setTimeOff(timeOff.filter(to => to.userId !== userId));
                  setRateHistory(rateHistory.filter(h => h.userId !== userId));
                  setRepeatingEntries(repeatingEntries.filter(r => r.userId !== userId));
                  
                  setModal(null);
                  setForm({});
                }} 
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === 'importSuccess' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-green-600">Import Successful</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="mb-6">
              <pre className="text-sm text-slate-700 whitespace-pre-wrap bg-slate-50 p-4 rounded-lg border">
                {form.importMessage}
              </pre>
            </div>
            <button 
              onClick={() => {setModal(null); setForm({});}} 
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {modal === 'importError' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-red-600">Import Error</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="mb-6">
              <pre className="text-sm text-slate-700 whitespace-pre-wrap bg-red-50 p-4 rounded-lg border border-red-200">
                {form.errorMessage}
              </pre>
            </div>
            <button 
              onClick={() => {setModal(null); setForm({});}} 
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {modal === 'confirmDeleteStage' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-red-600">Confirm Delete Stage</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="mb-6">
              <p className="text-slate-700 mb-2">
                Are you sure you want to delete stage <strong>{form.deleteStageName}</strong>?
              </p>
              <p className="text-sm text-red-600">
                ⚠️ This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => {setModal(null); setForm({});}} 
                className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setTasks(tasks.filter(x => x.id !== form.deleteStageId));
                  setModal(null);
                  setForm({});
                }} 
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
              >
                Delete Stage
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === 'confirmDeleteProject' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-red-600">Confirm Delete Project</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="mb-6">
              <p className="text-slate-700 mb-3">
                Are you sure you want to delete project <strong>{form.deleteProjectName}</strong>?
              </p>
              <p className="text-sm text-slate-600 mb-2">This will permanently delete:</p>
              <ul className="text-sm text-slate-600 list-disc list-inside space-y-1 mb-3">
                <li>The project</li>
                <li>All time entries associated with this project</li>
                <li>All repeating entries for this project</li>
              </ul>
              <p className="text-sm text-red-600 font-medium">
                ⚠️ This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => {setModal(null); setForm({});}} 
                className="flex-1 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  const projectId = form.deleteProjectId;
                  
                  // Delete project and all related data
                  setProjects(projects.filter(p => p.id !== projectId));
                  setTimeEntries(timeEntries.filter(e => e.projectId !== projectId));
                  setRepeatingEntries(repeatingEntries.filter(r => r.projectId !== projectId));
                  
                  setModal(null);
                  setForm({});
                }} 
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Project Expense Modal */}
      {modal === 'addProjectExpense' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full" style={{ fontFamily: 'Raleway, sans-serif' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>Add Project Expense</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <select 
                value={form.expenseProjectId||''} 
                onChange={(e) => setForm({...form, expenseProjectId:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              >
                <option value="">Select Project</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              
              <select 
                value={form.expenseCategory||''} 
                onChange={(e) => setForm({...form, expenseCategory:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              >
                <option value="">Select Category</option>
                <option value="Consultants">Consultants</option>
                <option value="Travel">Travel</option>
                <option value="Materials">Materials (Prints, Models, Renders)</option>
                <option value="Miscellaneous">Miscellaneous (Permits, Software, etc.)</option>
              </select>
              
              <input 
                type="text" 
                placeholder="Description" 
                value={form.expenseDescription||''} 
                onChange={(e) => setForm({...form, expenseDescription:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              />
              
              <input 
                type="number" 
                placeholder="Amount (₹)" 
                value={form.expenseAmount||''} 
                onChange={(e) => setForm({...form, expenseAmount:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              />
              
              <input 
                type="date" 
                value={form.expenseDate||new Date().toISOString().split('T')[0]} 
                onChange={(e) => setForm({...form, expenseDate:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              />
              
              <select 
                value={form.expenseStatus||'planned'} 
                onChange={(e) => setForm({...form, expenseStatus:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              >
                <option value="planned">Planned</option>
                <option value="committed">Committed</option>
                <option value="invoiced">Invoiced</option>
                <option value="paid">Paid</option>
              </select>
              
              <button 
                onClick={() => {
                  if(!form.expenseProjectId || !form.expenseCategory || !form.expenseDescription || !form.expenseAmount) {
                    alert('Please fill all required fields');
                    return;
                  }
                  
                  setProjectExpenses([...projectExpenses, {
                    id: Date.now(),
                    projectId: parseInt(form.expenseProjectId),
                    category: form.expenseCategory,
                    description: form.expenseDescription,
                    amount: parseFloat(form.expenseAmount),
                    date: form.expenseDate || new Date().toISOString().split('T')[0],
                    status: form.expenseStatus || 'planned'
                  }]);
                  
                  setModal(null);
                  setForm({});
                }} 
                className="w-full py-2 rounded-lg font-medium transition-all"
                style={{
                  background: '#9F902A',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 400
                }}
                onMouseEnter={(e) => e.target.style.background = '#7F7321'}
                onMouseLeave={(e) => e.target.style.background = '#9F902A'}
              >
                Add Expense
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Office Overhead Modal */}
      {modal === 'addOverhead' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full" style={{ fontFamily: 'Raleway, sans-serif' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>Add Office Overhead</h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            <div className="space-y-3">
              <input 
                type="month" 
                value={form.overheadMonth||new Date().toISOString().substring(0,7)} 
                onChange={(e) => setForm({...form, overheadMonth:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              />
              
              <select 
                value={form.overheadCategory||''} 
                onChange={(e) => setForm({...form, overheadCategory:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              >
                <option value="">Select Category</option>
                <option value="Premises">Premises (Rent, Maintenance)</option>
                <option value="Energy & Utilities">Energy & Utilities</option>
                <option value="Office Operations">Office Operations</option>
                <option value="Equipment & IT">Equipment & IT</option>
                <option value="HR">Human Resources</option>
                <option value="Professional">Professional Services</option>
                <option value="Marketing">Marketing & Business Dev</option>
                <option value="Finance">Finance & Admin</option>
              </select>
              
              <input 
                type="text" 
                placeholder="Subcategory (e.g., Rent, Electricity)" 
                value={form.overheadSubcategory||''} 
                onChange={(e) => setForm({...form, overheadSubcategory:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              />
              
              <input 
                type="number" 
                placeholder="Amount (₹)" 
                value={form.overheadAmount||''} 
                onChange={(e) => setForm({...form, overheadAmount:e.target.value})} 
                className="w-full px-3 py-2 border rounded-lg"
                style={{ fontSize: '13px' }}
              />
              
              <button 
                onClick={() => {
                  if(!form.overheadCategory || !form.overheadSubcategory || !form.overheadAmount) {
                    alert('Please fill all required fields');
                    return;
                  }
                  
                  setOfficeOverheads([...officeOverheads, {
                    id: Date.now(),
                    yearMonth: form.overheadMonth || new Date().toISOString().substring(0,7),
                    category: form.overheadCategory,
                    subcategory: form.overheadSubcategory,
                    amount: parseFloat(form.overheadAmount)
                  }]);
                  
                  setModal(null);
                  setForm({});
                }} 
                className="w-full py-2 rounded-lg font-medium transition-all"
                style={{
                  background: '#9F902A',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: 400
                }}
                onMouseEnter={(e) => e.target.style.background = '#7F7321'}
                onMouseLeave={(e) => e.target.style.background = '#9F902A'}
              >
                Add Overhead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Salary Variance Detail Modal */}
      {modal === 'salaryVarianceDetail' && form.salaryVarianceUserId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto" style={{ fontFamily: 'Raleway, sans-serif' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold" style={{ fontSize: '15px', fontWeight: 400 }}>
                Salary Variance Details
              </h3>
              <button onClick={() => {setModal(null); setForm({});}} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5"/>
              </button>
            </div>
            
            {(() => {
              const user = users.find(u => u.id === form.salaryVarianceUserId);
              if (!user) return null;
              
              const persistence = checkPersistence(user.id, form.salaryVarianceMonth);
              const months = persistence.months;
              
              return (
                <div className="space-y-4">
                  {/* User Info */}
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                    <div 
                      className="w-8 h-8 rounded-full flex-shrink-0"
                      style={{ 
                        backgroundColor: brioColors.roles[user.jobRole] || '#D4C4A0',
                        border: `4px solid ${teams.find(t => t.id === user.teamId)?.outlineColor || '#5B7A99'}`,
                        width: '32px',
                        height: '32px'
                      }}
                    />
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 400 }}>{user.name}</div>
                      <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                        {user.jobRole} - L{user.jobLevel}
                      </div>
                    </div>
                  </div>
                  
                  {/* 3-Month History */}
                  <div>
                    <h4 style={{ fontSize: '13px', fontWeight: 400, marginBottom: '12px' }}>
                      3-Month Variance History
                    </h4>
                    <div className="space-y-3">
                      {months.map((month, idx) => {
                        const isCurrentMonth = idx === 2;
                        return (
                          <div 
                            key={month.yearMonth} 
                            className={`p-4 border rounded-lg ${isCurrentMonth ? 'border-blue-500 bg-blue-50' : ''}`}
                            style={{ borderColor: isCurrentMonth ? '#3b82f6' : '#e0e0e0' }}
                          >
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <div style={{ fontSize: '13px', fontWeight: 400 }}>
                                  {month.yearMonth} {isCurrentMonth && '(Current)'}
                                </div>
                                <div style={{ fontSize: '13px', fontWeight: 200, fontStyle: 'italic', color: '#666666' }}>
                                  {month.interpretation === 'unpaid_overtime' ? 'Unpaid overtime detected' :
                                   month.interpretation === 'under_utilisation' ? 'Under-utilisation' : 'On target'}
                                </div>
                              </div>
                              {month.excessVariance > 0 && (
                                <span className={`px-2 py-1 rounded text-xs ${
                                  persistence.confirmed && isCurrentMonth ? 'bg-red-100 text-red-700' :
                                  idx === 1 ? 'bg-orange-100 text-orange-700' :
                                  'bg-yellow-100 text-yellow-700'
                                }`}>
                                  {persistence.confirmed && isCurrentMonth ? '🔴 Confirmed' :
                                   idx === 1 ? '🟠 Warning' : '🟡 Detected'}
                                </span>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4" style={{ fontSize: '13px' }}>
                              <div>
                                <div style={{ fontWeight: 300, color: '#666666' }}>Contracted Hours</div>
                                <div style={{ fontWeight: 400 }}>{month.contractedHours}h</div>
                              </div>
                              <div>
                                <div style={{ fontWeight: 300, color: '#666666' }}>Recorded Hours</div>
                                <div style={{ fontWeight: 400 }}>{month.recordedHours.toFixed(1)}h</div>
                              </div>
                              <div>
                                <div style={{ fontWeight: 300, color: '#666666' }}>Theoretical Cost</div>
                                <div style={{ fontWeight: 400 }}>₹{Math.round(month.theoreticalHourlyCost).toLocaleString('en-IN')}/h</div>
                              </div>
                              <div>
                                <div style={{ fontWeight: 300, color: '#666666' }}>Fixed Monthly Salary</div>
                                <div style={{ fontWeight: 400 }}>{fmtCurr(month.fixedMonthlySalaryCost)}</div>
                              </div>
                              <div>
                                <div style={{ fontWeight: 300, color: '#666666' }}>Recorded Hours Cost</div>
                                <div style={{ fontWeight: 400 }}>{fmtCurr(month.recordedHoursCost)}</div>
                              </div>
                              <div>
                                <div style={{ fontWeight: 300, color: '#666666' }}>Variance</div>
                                <div style={{ 
                                  fontWeight: 400,
                                  color: month.variance > 0 ? '#7F7321' : month.variance < 0 ? '#9F902A' : '#000000'
                                }}>
                                  {fmtCurr(month.variance)}
                                </div>
                              </div>
                              <div>
                                <div style={{ fontWeight: 300, color: '#666666' }}>Tolerance (10%)</div>
                                <div style={{ fontWeight: 400 }}>{fmtCurr(month.toleranceCost)}</div>
                              </div>
                              <div>
                                <div style={{ fontWeight: 300, color: '#666666' }}>Excess Variance</div>
                                <div style={{ 
                                  fontWeight: 400,
                                  color: month.excessVariance > 0 ? '#7F7321' : '#9F902A'
                                }}>
                                  {month.excessVariance > 0 ? fmtCurr(month.excessVariance) : '—'}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  
                  {/* Persistence Status */}
                  <div className={`p-4 rounded-lg ${
                    persistence.confirmed ? 'bg-red-50 border border-red-200' :
                    months.filter(m => m.excessVariance > 0).length === 2 ? 'bg-orange-50 border border-orange-200' :
                    months.filter(m => m.excessVariance > 0).length === 1 ? 'bg-yellow-50 border border-yellow-200' :
                    'bg-green-50 border border-green-200'
                  }`}>
                    <div style={{ fontSize: '13px', fontWeight: 400, marginBottom: '8px' }}>
                      {persistence.confirmed ? '🔴 Confirmed - Capacity Adjustment Applied' :
                       months.filter(m => m.excessVariance > 0).length === 2 ? '🟠 Persistence Warning (2/3 months)' :
                       months.filter(m => m.excessVariance > 0).length === 1 ? '🟡 Monitoring (1/3 months)' :
                       '✅ Within Tolerance'}
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 300, color: '#666666' }}>
                      {persistence.confirmed 
                        ? `Confirmed excess variance of ${fmtCurr(persistence.confirmedExcessVariance)} is deducted from capacity-adjusted profit.`
                        : `Excess variance must persist for 3 consecutive months to affect capacity-adjusted profit.`
                      }
                    </div>
                  </div>
                  
                  {/* Explanation */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p style={{ fontSize: '13px', fontWeight: 300 }}>
                      <strong>How it works:</strong> Variance = (Recorded Hours × Hourly Cost) - Fixed Salary. 
                      A 10% tolerance band applies. Only excess variance persisting for 3 consecutive months 
                      affects capacity-adjusted profit as a management indicator.
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* DATA MANAGEMENT MODAL */}
      {modal === 'dataManagement' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold">📊 Data Management</h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6"/>
              </button>
            </div>

            <div className="space-y-4">
              {/* Current Data Stats */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-bold text-blue-900 mb-2">Current Data:</h4>
                <div className="grid grid-cols-2 gap-2 text-sm text-blue-800">
                  <div>👥 Users: {users.length}</div>
                  <div>👥 Teams: {teams.length}</div>
                  <div>📁 Projects: {projects.length}</div>
                  <div>🏢 Clients: {clients.length}</div>
                  <div>📋 Tasks: {tasks.length}</div>
                  <div>📊 Time Entries: {timeEntries.length.toLocaleString()}</div>
                  <div>⏰ Total Hours: {(timeEntries.reduce((s,e) => s+e.duration, 0)/3600).toFixed(1)}h</div>
                </div>
              </div>

              {/* Export Data */}
              <div className="border rounded-lg p-4">
                <h4 className="font-bold mb-2 flex items-center gap-2">
                  <Download className="w-5 h-5 text-green-600"/>
                  Export All Data
                </h4>
                <p className="text-sm text-slate-600 mb-2">
                  Download a complete backup of all your data as a JSON file. This includes users, teams, projects, clients, time entries, and all settings.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded p-2 mb-3">
                  <p className="text-xs text-blue-800">
                    📱 <strong>iPad:</strong> After clicking Export, the file will download to your Files app → Downloads folder. You may need to tap "Download" in Safari's download manager.
                  </p>
                </div>
                <button 
                  onClick={() => {exportAllData(); setModal(null);}} 
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition"
                >
                  📥 Export Complete Backup
                </button>
              </div>

              {/* Import Data */}
              <div className="border rounded-lg p-4">
                <h4 className="font-bold mb-2 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-blue-600"/>
                  Import Data
                </h4>
                <p className="text-sm text-slate-600 mb-2">
                  Import a previously exported backup file. This will REPLACE all current data.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded p-2 mb-3">
                  <p className="text-xs text-blue-800">
                    📱 <strong>iPad:</strong> Tap "Select Backup File" → Choose "Browse" → Navigate to Files → Downloads → Select your .json backup file.
                  </p>
                </div>
                <label className="block w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition cursor-pointer text-center">
                  📤 Select Backup File to Import
                  <input 
                    type="file" 
                    accept=".json" 
                    onChange={(e) => {importAllData(e); setModal(null);}} 
                    className="hidden"
                  />
                </label>
              </div>

              {/* Generate Test Data */}
              {currentUser.role === 'admin' && (
                <div className="border rounded-lg p-4" style={{ borderColor: '#9F902A', background: 'rgba(159, 144, 42, 0.05)' }}>
                  <h4 className="font-bold mb-2 flex items-center gap-2" style={{ color: '#7F7321' }}>
                    <Zap className="w-5 h-5"/>
                    Generate Test Data (Admin Only)
                  </h4>
                  <p className="text-sm text-slate-600 mb-2">
                    Generate realistic test data for stress testing:
                    <ul className="list-disc list-inside ml-2 mt-2">
                      <li>50 employees</li>
                      <li>50 projects across 20 clients</li>
                      <li>~365,000 time entries (10 years)</li>
                      <li>Rate history and holidays</li>
                    </ul>
                  </p>
                  <div className="bg-blue-50 border border-blue-200 rounded p-2 mb-3">
                    <p className="text-xs text-blue-800">
                      📱 <strong>iPad:</strong> Generation takes ~60 seconds. You'll see a progress bar. Don't close the app or switch tabs during generation.
                    </p>
                  </div>
                  <button 
                    onClick={() => {setModal(null); generateTestData();}} 
                    className="w-full text-white py-3 px-4 rounded-lg font-medium transition"
                    style={{
                      background: '#9F902A'
                    }}
                  >
                    ⚡ Generate Stress Test Data
                  </button>
                </div>
              )}

              {/* Clear All Data */}
              {currentUser.role === 'admin' && (
                <div className="border border-red-300 rounded-lg p-4 bg-red-50">
                  <h4 className="font-bold mb-2 flex items-center gap-2 text-red-700">
                    <Trash2 className="w-5 h-5"/>
                    Clear All Data (Danger Zone)
                  </h4>
                  <p className="text-sm text-red-600 mb-3">
                    Permanently delete ALL data from the application. This action cannot be undone!
                  </p>
                  <button 
                    onClick={() => {setModal(null); clearAllData();}} 
                    className="w-full bg-red-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-red-700 transition"
                  >
                    🗑️ Clear All Data
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GENERATING PROGRESS MODAL */}
      {modal === 'generating' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold mb-4 text-center">⚡ Generating Test Data</h3>
            <div className="mb-4">
              <div className="bg-slate-200 rounded-full h-6 overflow-hidden">
                <div 
                  className="h-full transition-all duration-300 flex items-center justify-center text-white text-sm font-bold"
                  style={{
                    width: `${testDataProgress}%`,
                    background: '#9F902A'
                  }}
                >
                  {testDataProgress}%
                </div>
              </div>
            </div>
            <p className="text-center text-slate-600">
              {testDataProgress < 30 && 'Creating users, projects, and clients...'}
              {testDataProgress >= 30 && testDataProgress < 95 && 'Generating time entries... (this may take a minute)'}
              {testDataProgress >= 95 && 'Almost done!'}
            </p>
            <p className="text-center text-xs text-slate-500 mt-2">
              Please don't close this window
            </p>
          </div>
        </div>
      )}
    </div>
  );
}