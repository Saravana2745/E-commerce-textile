import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PureSilkComponent } from './pure-silk.component';

describe('PureSilkComponent', () => {
  let component: PureSilkComponent;
  let fixture: ComponentFixture<PureSilkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PureSilkComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PureSilkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
