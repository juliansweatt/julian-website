import { CommonModule } from '@angular/common';

import { EducationComponent } from './components/education/education.component';
import { EmploymentComponent } from './components/employment/employment.component';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FitSkillTextDirective } from './components/skills/fit-skill-text.directive';
import { SkillsComponent } from './components/skills/skills.component';
import { ConnectComponent } from './components/connect/connect.component';
import { provideHttpClient } from '@angular/common/http';
import { ProjectsComponent } from './components/projects/projects.component';
import { JsonImportService } from './services/json-import.service';
import { NgModule } from '@angular/core';
import { ResumeComponent } from './resume.component';

@NgModule({
  declarations: [
    EducationComponent,
    EmploymentComponent,
    SkillsComponent,
    FitSkillTextDirective,
    ConnectComponent,
    ProjectsComponent,
    ResumeComponent
  ],
  imports: [
    CommonModule,
    MatIconModule,
    MatCardModule,
    MatButtonModule,
    MatGridListModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
  ],
  providers: [provideHttpClient(), JsonImportService],
  bootstrap: [],
})
export class ResumeModule { }
