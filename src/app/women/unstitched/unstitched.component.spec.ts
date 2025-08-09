import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnstitchedComponent } from './unstitched.component';

describe('UnstitchedComponent', () => {
  let component: UnstitchedComponent;
  let fixture: ComponentFixture<UnstitchedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnstitchedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnstitchedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
