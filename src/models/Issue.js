
export default class Issue {
  constructor(id, summary, description, project, assignee, createdBy,
              priority, status, type, sprint, storyPoint, tags, createdOn, lastUpdated) {
    this.id          = id;
    this.summary     = summary;
    this.description = description;
    this.project     = project;      
    this.assignee    = assignee;
    this.createdBy   = createdBy;    
    this.priority    = priority;     
    this.status      = status;       
    this.type        = type;         
    this.sprint      = sprint;
    this.storyPoint  = storyPoint;
    this.tags        = tags;
    this.createdOn   = createdOn;
    this.lastUpdated = lastUpdated;
  }
}
