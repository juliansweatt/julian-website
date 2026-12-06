import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { date, location } from '../../resume.component';
import { JsonImportService } from '../../services/json-import.service';

class education
{
  institution: string;
  startDate: date;
  endDate: date;
  degree: string;
  minor: string;
  gpa: number;
  location: location;
  courses: Array<string>;
  graduated: boolean;
  graduatedWith: string;
  important: boolean;

  constructor(institution: string, startDate: date, endDate: date, degree: string, minor:string = null, gpa: number, location: location, courses: Array<string> = null, graduated: boolean = true, graduatedWith: string = "", important: boolean = true)
  {
    this.institution = institution;
    this.startDate = startDate;
    this.endDate = endDate;
    this.degree = degree;
    this.minor = minor;
    this.gpa = gpa;
    this.location = location;
    this.courses = courses;
    this.graduated = graduated;
    this.graduatedWith = graduatedWith
    this.important = important;
  }
}

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-education',
  templateUrl: './education.component.html',
  styleUrls: ['./education.component.css']
})
export class EducationComponent implements OnInit {
  educationHistory: Array<education> = new Array();
  displayAll:boolean = false;

  constructor( private json: JsonImportService ) {
    json.jsonReady.subscribe(ready=>{
      if(ready.valueOf())
      {
        // Import from JSON File
        for(let educationInstance of json.getEducation())
        {
          // Transform Object(s)
          let startDate = new date(educationInstance.startDate.month, educationInstance.startDate.day, educationInstance.startDate.year);
          let endDate = new date(educationInstance.endDate.month, educationInstance.endDate.day, educationInstance.endDate.year);
          let institutionLocation = new location(educationInstance.location.city, educationInstance.location.zipCode, educationInstance.location.state, educationInstance.location.country);
          
          // Push to Display
          this.educationHistory.push(new education(educationInstance.institution, startDate, endDate, educationInstance.degree, educationInstance.minor, educationInstance.gpa, institutionLocation, educationInstance.courses, educationInstance.graduated, educationInstance.graduatedWith, educationInstance.important));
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
