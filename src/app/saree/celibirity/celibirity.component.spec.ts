import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CelibirityComponent } from './celibirity.component';

describe('CelibirityComponent', () => {
  let component: CelibirityComponent;
  let fixture: ComponentFixture<CelibirityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CelibirityComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CelibirityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
