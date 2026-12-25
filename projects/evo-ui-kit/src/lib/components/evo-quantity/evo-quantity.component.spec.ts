import {Component} from '@angular/core';
import {ComponentFixture, TestBed, waitForAsync} from '@angular/core/testing';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {By} from '@angular/platform-browser';
import {EvoQuantityComponent} from './evo-quantity.component';
import {EvoQuantityModule} from './evo-quantity.module';

describe('EvoQuantityComponent', () => {
    const CONTROL_BTN_SELECTOR = '.evo-quantity__control';
    const INPUT_SELECTOR = '.evo-quantity__field';

    let component: EvoQuantityComponent;
    let fixture: ComponentFixture<EvoQuantityComponent>;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({imports: [EvoQuantityModule]}).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(EvoQuantityComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        fixture.detectChanges();
        expect(component).toBeTruthy();
    });

    describe('ControlValueAccessor', () => {
        it('should set value through writeValue', () => {
            component.writeValue(5);
            fixture.detectChanges();
            expect(component.control.value).toBe(5);
        });

        it('should not call onChange when writeValue is called', () => {
            const onChangeSpy = jasmine.createSpy('onChange');
            component.registerOnChange(onChangeSpy);

            component.writeValue(10);
            fixture.detectChanges();

            expect(onChangeSpy).not.toHaveBeenCalled();
            expect(component.control.value).toBe(10);
        });

        it('should call onChange on user interaction via step buttons', () => {
            const onChangeSpy = jasmine.createSpy('onChange');
            component.registerOnChange(onChangeSpy);
            component.writeValue(5);
            fixture.detectChanges();

            const buttons = fixture.debugElement.queryAll(By.css(CONTROL_BTN_SELECTOR));
            buttons[1].nativeElement.click();

            expect(onChangeSpy).toHaveBeenCalledWith(6);
            expect(onChangeSpy).toHaveBeenCalledTimes(1);
        });
    });

    describe('min/max constraints', () => {
        it('should not go below min value', () => {
            component.min = 0;
            component.step = 2;
            component.writeValue(1);
            fixture.detectChanges();

            const buttons = fixture.debugElement.queryAll(By.css(CONTROL_BTN_SELECTOR));
            buttons[0].nativeElement.click();

            expect(component.control.value).toBe(0);
        });

        it('should not go above max value', () => {
            component.max = 10;
            component.step = 2;
            component.writeValue(9);
            fixture.detectChanges();

            const buttons = fixture.debugElement.queryAll(By.css(CONTROL_BTN_SELECTOR));
            buttons[1].nativeElement.click();

            expect(component.control.value).toBe(10);
        });
    });

    describe('accessibility', () => {
        it('should provide accessible names for controls', () => {
            component.writeValue(5);
            fixture.detectChanges();

            const input = fixture.debugElement.query(By.css(INPUT_SELECTOR));
            expect(input.nativeElement.getAttribute('aria-label')).toBe('Количество');
            expect(fixture.debugElement.query(By.css('button[aria-label="Уменьшить количество"]'))).toBeTruthy();
            expect(fixture.debugElement.query(By.css('button[aria-label="Увеличить количество"]'))).toBeTruthy();

            component.isDeletable = true;
            component.min = 1;
            component.writeValue(1);
            fixture.detectChanges();
            expect(fixture.debugElement.query(By.css('button[aria-label="Удалить"]'))).toBeTruthy();

            component.isInputAllowed = true;
            fixture.detectChanges();
            input.nativeElement.focus();
            fixture.detectChanges();
            expect(fixture.debugElement.query(By.css('button[aria-label="Подтвердить количество"]'))).toBeTruthy();
        });
    });

    describe('size', () => {
        it('should have normal size by default', () => {
            expect(component.size).toBe('normal');
        });

        it('should apply size-normal class by default', () => {
            expect(component.wrapClasses['evo-quantity__wrap_size-normal']).toBeTruthy();
        });

        it('should apply size-small class when size is small', () => {
            component.size = 'small';
            expect(component.wrapClasses['evo-quantity__wrap_size-small']).toBeTruthy();
        });
    });

    describe('theme', () => {
        it('should have default theme by default', () => {
            expect(component.theme).toBe('default');
        });

        it('should apply theme-default class by default', () => {
            expect(component.wrapClasses['evo-quantity__wrap_theme-default']).toBeTruthy();
        });

        it('should apply theme-borderless class when theme is borderless', () => {
            component.theme = 'borderless';
            expect(component.wrapClasses['evo-quantity__wrap_theme-borderless']).toBeTruthy();
        });
    });

    describe('error state', () => {
        it('should include error class when control is invalid', () => {
            component.control.setValidators(() => ({error: true}));
            component.control.updateValueAndValidity();
            expect(component.wrapClasses['evo-quantity__wrap_error']).toBeTruthy();
        });

        it('should not include error class when control is valid', () => {
            component.writeValue(5);
            expect(component.wrapClasses['evo-quantity__wrap_error']).toBeFalsy();
        });
    });

    describe('disabled state', () => {
        it('should disable control when setDisabledState is called with true', () => {
            component.setDisabledState(true);
            fixture.detectChanges();

            expect(component.control.disabled).toBeTruthy();
        });

        it('should enable control when setDisabledState is called with false', () => {
            component.setDisabledState(true);
            fixture.detectChanges();

            component.setDisabledState(false);
            fixture.detectChanges();

            expect(component.control.disabled).toBeFalsy();
        });

        it('should disable minus button when value equals min', () => {
            component.min = 0;
            component.writeValue(0);
            fixture.detectChanges();

            const buttons = fixture.debugElement.queryAll(By.css(CONTROL_BTN_SELECTOR));
            const minusBtn = buttons[0].nativeElement;

            expect(minusBtn.disabled).toBeTruthy();
        });

        it('should disable plus button when value equals max', () => {
            component.max = 10;
            component.writeValue(10);
            fixture.detectChanges();

            const plusBtnIcon = fixture.debugElement.query(By.css('evo-icon[shape="plus"]'));
            const plusBtn = plusBtnIcon.parent.nativeElement;

            expect(plusBtn.disabled).toBeTruthy();
        });

        it('should disable all buttons when control is disabled', () => {
            component.writeValue(5);
            component.setDisabledState(true);
            fixture.detectChanges();

            const buttons = fixture.debugElement.queryAll(By.css(CONTROL_BTN_SELECTOR));
            buttons.forEach((btn) => {
                expect(btn.nativeElement.disabled).toBeTruthy();
            });
        });

        it('should have disabled class on input when control is disabled', () => {
            component.setDisabledState(true);
            fixture.detectChanges();

            const input = fixture.debugElement.query(By.css(INPUT_SELECTOR));
            expect(input.nativeElement.classList).toContain('evo-quantity__field_disabled');
        });
    });

    describe('isDeletable', () => {
        const DELETE_BTN_SELECTOR = '.evo-quantity__control evo-icon[shape="delete"]';
        const MINUS_BTN_SELECTOR = '.evo-quantity__control evo-icon[shape="minus"]';

        it('should show delete button when isDeletable is true and value equals min', () => {
            component.isDeletable = true;
            component.min = 1;
            component.writeValue(1);
            fixture.detectChanges();

            const deleteBtn = fixture.debugElement.query(By.css(DELETE_BTN_SELECTOR));
            const minusBtn = fixture.debugElement.query(By.css(MINUS_BTN_SELECTOR));

            expect(deleteBtn).toBeTruthy();
            expect(minusBtn).toBeFalsy();
        });

        it('should show minus button when isDeletable is true but value is above min', () => {
            component.isDeletable = true;
            component.min = 1;
            component.writeValue(2);
            fixture.detectChanges();

            const deleteBtn = fixture.debugElement.query(By.css(DELETE_BTN_SELECTOR));
            const minusBtn = fixture.debugElement.query(By.css(MINUS_BTN_SELECTOR));

            expect(deleteBtn).toBeFalsy();
            expect(minusBtn).toBeTruthy();
        });

        it('should show minus button when isDeletable is false and value equals min', () => {
            component.isDeletable = false;
            component.min = 1;
            component.writeValue(1);
            fixture.detectChanges();

            const deleteBtn = fixture.debugElement.query(By.css(DELETE_BTN_SELECTOR));
            const minusBtn = fixture.debugElement.query(By.css(MINUS_BTN_SELECTOR));

            expect(deleteBtn).toBeFalsy();
            expect(minusBtn).toBeTruthy();
        });
    });

    describe('isInputAllowed', () => {
        it('should keep the step buttons when the readonly input receives focus', () => {
            spyOn(component.manualInputStart, 'emit');
            fixture.detectChanges();

            const input = fixture.debugElement.query(By.css(INPUT_SELECTOR));
            expect(input.nativeElement.readOnly).toBeTruthy();
            input.nativeElement.focus();
            fixture.detectChanges();

            expect(component.manualInputStart.emit).not.toHaveBeenCalled();
            expect(fixture.debugElement.query(By.css('evo-icon[shape="plus"]'))).toBeTruthy();
            expect(fixture.debugElement.query(By.css('evo-icon[shape="minus"]'))).toBeTruthy();
        });

        it('should not have readonly input when isInputAllowed is true', () => {
            component.isInputAllowed = true;
            fixture.detectChanges();

            const input = fixture.debugElement.query(By.css(INPUT_SELECTOR));
            expect(input.nativeElement.readOnly).toBeFalsy();
        });

        it('should have readonly input when disabled even if isInputAllowed is true', () => {
            component.isInputAllowed = true;
            component.setDisabledState(true);
            fixture.detectChanges();

            const input = fixture.debugElement.query(By.css(INPUT_SELECTOR));
            expect(input.nativeElement.readOnly).toBeTruthy();
        });
    });

    describe('pricePerOne hint', () => {
        const HINT_SELECTOR = '.evo-quantity__hint';

        it('should display hint when pricePerOne is set', () => {
            component.pricePerOne = 100;
            fixture.detectChanges();

            const hint = fixture.debugElement.query(By.css(HINT_SELECTOR));
            expect(hint).toBeTruthy();
        });

        it('should not display hint when pricePerOne is not set', () => {
            component.pricePerOne = undefined;
            fixture.detectChanges();

            const hint = fixture.debugElement.query(By.css(HINT_SELECTOR));
            expect(hint).toBeFalsy();
        });

        it('should not display hint when control is disabled', () => {
            component.pricePerOne = 100;
            component.setDisabledState(true);
            fixture.detectChanges();

            const hint = fixture.debugElement.query(By.css(HINT_SELECTOR));
            expect(hint).toBeFalsy();
        });
    });

    describe('string coercion', () => {
        it('should coerce string min to number', () => {
            component.min = '5';
            expect(component.min).toBe(5);
            expect(typeof component.min).toBe('number');
        });

        it('should coerce string max to number', () => {
            component.max = '100';
            expect(component.max).toBe(100);
            expect(typeof component.max).toBe('number');
        });

        it('should coerce string step to number', () => {
            component.step = '2';
            expect(component.step).toBe(2);
            expect(typeof component.step).toBe('number');
        });

        it('should coerce string pricePerOne to number', () => {
            component.pricePerOne = '150';
            expect(component.pricePerOne).toBe(150);
            expect(typeof component.pricePerOne).toBe('number');
        });

        it('should use default value for invalid min', () => {
            component.min = 'invalid';
            expect(component.min).toBe(0);
        });

        it('should use default value for invalid max', () => {
            component.max = 'invalid';
            expect(component.max).toBe(Infinity);
        });

        it('should use default value for invalid step', () => {
            component.step = 'invalid';
            expect(component.step).toBe(1);
        });

        it('should correctly increment with string step', () => {
            component.step = '5';
            component.writeValue(10);
            fixture.detectChanges();

            const plusBtnIcon = fixture.debugElement.query(By.css('evo-icon[shape="plus"]'));
            plusBtnIcon.parent.nativeElement.click();

            expect(component.control.value).toBe(15);
        });
    });
});

@Component({
    template: `
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <evo-quantity
                formControlName="quantity"
                min="1"
                [max]="max"
                [step]="step"
                [isDeletable]="true"
                [isInputAllowed]="true"
                (manualInputStart)="onStart()"
                (manualInputEnd)="onEnd()"
                (delete)="onDelete()"
            ></evo-quantity>
            <input class="other" />
        </form>
    `,
})
class QuantityFormHostComponent {
    form = new FormGroup({quantity: new FormControl(5)});
    max: number | string = '10';
    step = 1;
    onSubmit = jasmine.createSpy('submit');
    onStart = jasmine.createSpy('manualInputStart');
    onEnd = jasmine.createSpy('manualInputEnd');
    onDelete = jasmine.createSpy('delete');
}

describe('EvoQuantityComponent in a reactive form', () => {
    let fixture: ComponentFixture<QuantityFormHostComponent>;
    let host: QuantityFormHostComponent;
    let input: HTMLInputElement;
    let other: HTMLInputElement;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [ReactiveFormsModule, EvoQuantityModule],
            declarations: [QuantityFormHostComponent],
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(QuantityFormHostComponent);
        host = fixture.componentInstance;
        fixture.detectChanges();
        input = fixture.nativeElement.querySelector('evo-quantity input');
        other = fixture.nativeElement.querySelector('.other');
    });

    function button(shape: string): HTMLButtonElement {
        return fixture.nativeElement.querySelector(`evo-icon[shape="${shape}"]`)?.closest('button');
    }

    function enterValue(value: number): void {
        input.focus();
        fixture.detectChanges();
        input.value = String(value);
        input.dispatchEvent(new Event('input', {bubbles: true}));
        fixture.detectChanges();
    }

    function pressKey(target: HTMLElement, key: string): KeyboardEvent {
        const event = new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true});
        target.dispatchEvent(event);
        fixture.detectChanges();
        return event;
    }

    it('should increment and decrement the quantity without submitting the form', () => {
        button('plus').click();
        fixture.detectChanges();
        expect(host.form.value.quantity).toBe(6);

        button('minus').click();
        fixture.detectChanges();
        expect(host.form.value.quantity).toBe(5);
        expect(host.onSubmit).not.toHaveBeenCalled();
    });

    it('should emit delete without submitting the form', () => {
        host.form.controls.quantity.setValue(1);
        fixture.detectChanges();
        button('delete').click();

        expect(host.onDelete).toHaveBeenCalledTimes(1);
        expect(host.onSubmit).not.toHaveBeenCalled();
    });

    it('should update the buttons after a silent model write', () => {
        const quantity = host.form.controls.quantity;
        quantity.setValue(1, {emitEvent: false});
        fixture.detectChanges();
        expect(button('delete')).toBeTruthy();

        quantity.setValue(10, {emitEvent: false});
        fixture.detectChanges();
        expect(input.value).toBe('10');
        expect(button('delete')).toBeFalsy();
        expect(button('minus')).toBeTruthy();
        expect(button('plus').disabled).toBeTrue();
    });

    it('should keep edits local and show only the check button until confirmation', () => {
        enterValue(8);

        expect(host.onStart).toHaveBeenCalledTimes(1);
        expect(host.onEnd).not.toHaveBeenCalled();
        expect(host.form.controls.quantity.untouched).toBeTrue();
        expect(host.form.value.quantity).toBe(5);
        expect(button('check-rounded')).toBeTruthy();
        expect(button('plus')).toBeFalsy();
        expect(button('minus')).toBeFalsy();
    });

    it('should allow focusing the check button and confirm without submitting the form', () => {
        enterValue(8);
        button('check-rounded').focus();
        fixture.detectChanges();
        expect(host.onEnd).not.toHaveBeenCalled();

        button('check-rounded').click();
        fixture.detectChanges();
        expect(host.form.value.quantity).toBe(8);
        expect(host.onEnd).toHaveBeenCalledTimes(1);
        expect(host.onSubmit).not.toHaveBeenCalled();
    });

    it('should confirm on Enter and clamp the value to the configured maximum', () => {
        enterValue(15);
        expect(pressKey(input, 'Enter').defaultPrevented).toBeTrue();

        expect(host.form.value.quantity).toBe(10);
        expect(input.value).toBe('10');
        expect(host.onEnd).toHaveBeenCalledTimes(1);
        expect(button('plus').disabled).toBeTrue();
    });

    it('should commit on Enter when the parent control updates on blur', () => {
        const quantity = new FormControl(5, {updateOn: 'blur'});
        host.form.setControl('quantity', quantity);
        fixture.detectChanges();
        enterValue(8);
        pressKey(input, 'Enter');

        expect(quantity.touched).toBeTrue();
        expect(host.form.value.quantity).toBe(8);
        expect(input.value).toBe('8');
    });

    it('should restore a null value below min on Escape without changing the model', () => {
        const quantity = host.form.controls.quantity;
        quantity.reset();
        fixture.detectChanges();
        enterValue(8);
        pressKey(input, 'Escape');

        expect(input.value).toBe('');
        expect(quantity.value).toBeNull();
        expect(quantity.pristine).toBeTrue();
        expect(host.onEnd).toHaveBeenCalledTimes(1);
    });

    it('should restore the original value on outside click even if max changed while editing', () => {
        enterValue(8);
        host.max = 3;
        fixture.detectChanges();
        other.click();
        fixture.detectChanges();

        expect(input.value).toBe('5');
        expect(host.form.value.quantity).toBe(5);
        expect(host.form.pristine).toBeTrue();
        expect(host.onEnd).toHaveBeenCalledTimes(1);
    });

    it('should ignore keys from other fields even while editing', () => {
        enterValue(8);
        expect(pressKey(other, 'Enter').defaultPrevented).toBeFalse();
        expect(pressKey(other, 'Escape').defaultPrevented).toBeFalse();
        expect(host.onEnd).not.toHaveBeenCalled();
        expect(host.form.value.quantity).toBe(5);
    });

    it('should cancel when focus leaves the component', () => {
        enterValue(8);
        other.focus();
        fixture.detectChanges();

        expect(host.onEnd).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(other);
        expect(input.value).toBe('5');
        expect(host.form.value.quantity).toBe(5);
        expect(button('plus')).toBeTruthy();
    });

    it('should discard the draft when the parent disables the control', () => {
        const quantity = host.form.controls.quantity;
        enterValue(8);
        quantity.disable({emitEvent: false});
        fixture.detectChanges();

        expect(input.disabled).toBeTrue();
        expect(button('check-rounded')).toBeFalsy();
        expect(button('plus').disabled).toBeTrue();
        expect(host.onEnd).toHaveBeenCalledTimes(1);
        expect(pressKey(other, 'Enter').defaultPrevented).toBeFalse();
        expect(quantity.value).toBe(5);

        quantity.enable({emitEvent: false});
        fixture.detectChanges();
        expect(input.value).toBe('5');
        expect(button('plus').disabled).toBeFalse();
    });

    it('should use the same step for native input and step buttons', () => {
        host.step = 2;
        fixture.detectChanges();
        input.focus();
        input.stepUp();
        input.dispatchEvent(new Event('input', {bubbles: true}));
        pressKey(input, 'Enter');
        expect(host.form.value.quantity).toBe(7);

        button('minus').click();
        expect(host.form.value.quantity).toBe(5);
    });
});
