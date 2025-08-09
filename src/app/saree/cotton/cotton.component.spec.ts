import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CottonComponent } from './cotton.component';

describe('CottonComponent', () => {
  let component: CottonComponent;
  let fixture: ComponentFixture<CottonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CottonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CottonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
