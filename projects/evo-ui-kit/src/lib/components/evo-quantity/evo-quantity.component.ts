import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    ElementRef,
    EventEmitter,
    forwardRef,
    Input,
    Output,
    ViewChild,
} from '@angular/core';
import {ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR, Validators} from '@angular/forms';
import {coerceNumberProperty, NumberInput} from '@angular/cdk/coercion';
import {InputMode} from './enums/input-mode';
import {EvoQuantitySize} from './types/evo-quantity-size';
import {EvoQuantityTheme} from './types/evo-quantity-theme';

@Component({
    selector: 'evo-quantity',
    templateUrl: './evo-quantity.component.html',
    styleUrls: ['./evo-quantity.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => EvoQuantityComponent),
            multi: true,
        },
    ],
})
export class EvoQuantityComponent implements ControlValueAccessor {
    @Input()
    get min(): number {
        return this._min;
    }
    set min(value: NumberInput) {
        this._min = coerceNumberProperty(value, 0);
    }

    @Input()
    get max(): number {
        return this._max;
    }
    set max(value: NumberInput) {
        this._max = coerceNumberProperty(value, Infinity);
    }

    @Input()
    get step(): number {
        return this._step;
    }
    set step(value: NumberInput) {
        this._step = coerceNumberProperty(value, 1);
    }

    @Input()
    get pricePerOne(): number {
        return this._pricePerOne;
    }
    set pricePerOne(value: NumberInput) {
        this._pricePerOne = coerceNumberProperty(value);
    }

    @Input() isInputAllowed = false;
    @Input() isDeletable = false;
    @Input() size: EvoQuantitySize = 'normal';
    @Input() theme: EvoQuantityTheme = 'default';

    @Output() delete = new EventEmitter<void>();
    @Output() manualInputStart = new EventEmitter<void>(); // u may need to disable submit btn while manual mode is active
    @Output() manualInputEnd = new EventEmitter<void>();

    @ViewChild('inputElement') inputElement: ElementRef<HTMLInputElement>;

    mode = InputMode.PER_BUTTONS;
    readonly InputMode = InputMode;

    readonly control = new FormControl(null, {
        validators: [
            // arrow functions cuz this.min and this.max may change in runtime
            (control) => Validators.min(this.min)(control),
            (control) => Validators.max(this.max)(control),
        ],
        updateOn: 'change',
    });
    private lastConfirmedValue: number | null = null;
    private onChange?: (value: number | null) => void;
    private onTouched?: () => void;

    private _max = Infinity;
    private _min = 0;
    private _step = 1;
    private _pricePerOne: number;

    constructor(private readonly cdr: ChangeDetectorRef) {}

    get wrapClasses(): {[cssClass: string]: boolean} {
        return {
            'evo-quantity__wrap_error': this.control.invalid,
            [`evo-quantity__wrap_size-${this.size}`]: true,
            [`evo-quantity__wrap_theme-${this.theme}`]: true,
        };
    }

    onInputFocus(): void {
        if (!this.isInputAllowed || this.control.disabled || this.mode === InputMode.MANUAL) {
            return;
        }

        this.mode = InputMode.MANUAL;
        this.manualInputStart.emit();
    }

    onFocusOut(event: FocusEvent): void {
        const wrapper = event.currentTarget as HTMLElement;
        if (!wrapper.contains(event.relatedTarget as Node)) {
            this.finishManualMode('cancel');
        }
    }

    finishManualMode(action: 'confirm' | 'cancel', event?: KeyboardEvent): void {
        if (this.mode !== InputMode.MANUAL) {
            return;
        }

        event?.preventDefault();
        this.mode = InputMode.PER_BUTTONS;
        this.inputElement.nativeElement.blur();

        if (action === 'confirm' && this.control.enabled) {
            this.confirmValue(this.getNearestValidValue(this.control.value));
        } else {
            this.control.setValue(this.lastConfirmedValue);
        }

        if (this.control.enabled) {
            this.onTouched?.();
        }
        this.manualInputEnd.emit();
    }

    onChangeValueByStepClick(step: number): void {
        const newValue = this.control.value + step;
        this.confirmValue(this.getNearestValidValue(newValue));

        this.onTouched?.();
    }

    onDeleteBtnClick(): void {
        this.delete.emit();
    }

    writeValue(value: number | null): void {
        this.lastConfirmedValue = value;
        this.control.setValue(value);
        this.cdr.markForCheck();
    }

    registerOnChange(fn: (value: number | null) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        if (isDisabled) {
            this.control.disable();
            this.finishManualMode('cancel');
        } else {
            this.control.enable();
        }
        this.cdr.markForCheck();
    }

    private confirmValue(value: number): void {
        this.control.setValue(value);

        if (value === this.lastConfirmedValue) {
            return;
        }

        this.lastConfirmedValue = value;
        this.onChange?.(value);
    }

    private getNearestValidValue(value: number): number {
        if (this.min <= value && value <= this.max) {
            return value;
        }

        if (value < this.min) {
            return this.min;
        }

        return this.max;
    }
}
