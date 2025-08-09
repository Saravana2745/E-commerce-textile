import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SilkComponent } from './silk.component';

describe('SilkComponent', () => {
  let component: SilkComponent;
  let fixture: ComponentFixture<SilkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SilkComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SilkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
