import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { date, location } from '../../resume.component';
import { EmploymentDetail, JsonImportService } from '../../services/json-import.service';

class job
{
  employer: string;
  startDate: date;
  endDate: date;
  jobTitle: string;
  location: location;
  details: Array<EmploymentDetail>;
  hasExtraDetails: boolean;
  showExtraDetails = false;
  important: boolean;

  constructor(employer: string, startDate:date, endDate:date, jobTitle:string, 
    location: location, details: Array<string | EmploymentDetail> = new Array(), important:boolean = true,
    public focus?: string)
  {
    this.employer= employer;
    this.startDate=startDate;
    this.endDate=endDate;
    this.jobTitle=jobTitle;
    this.location=location;
    const normalizedDetails = details.map(detail => typeof detail === 'string' ? { text: detail } : detail);
    const extraDetails = normalizedDetails.filter(detail => detail.extra);
    this.details = [...normalizedDetails.filter(detail => !detail.extra), ...extraDetails];
    this.hasExtraDetails = extraDetails.length > 0;
    this.important=important;
  }
}

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-employment',
  templateUrl: './employment.component.html',
  styleUrls: ['./employment.component.css']
})
export class EmploymentComponent implements OnInit {
  employmentHistory:Array<job> = new Array();
  displayAll:boolean = false;

  constructor( private json:JsonImportService ) {
    json.jsonReady.subscribe(ready=>{
      if(ready.valueOf())
      {
        // Import from JSON File
        for(let employmentInstance of json.getEmployment())
        {
          // Transform Object(s)
          let startDate = new date(employmentInstance.startDate.month, employmentInstance.startDate.day, employmentInstance.startDate.year);
          let endDate:any 
          
          if(employmentInstance.endDate){
            endDate = new date(employmentInstance.endDate.month, employmentInstance.endDate.day, employmentInstance.endDate.year);
          } else {
            endDate = null
          }

          let businessLocation = new location(employmentInstance.location.city, employmentInstance.location.zipCode, employmentInstance.location.state, employmentInstance.location.country);

          // Push to Display
          this.employmentHistory.push(new job(employmentInstance.employer, startDate, endDate, employmentInstance.jobTitle, businessLocation, employmentInstance.details, employmentInstance.important, employmentInstance.focus));
        }
      }
    })
  }

  toggleShow()
  {
    if(this.displayAll)
    {
      this.displayAll = false;
    }
    else{
      this.displayAll = true;
    }
  }


  ngOnInit() {
  }
}
