import {moduleMetadata} from '@storybook/angular';
import {
    EvoQuantityModule,
    EvoQuantitySize,
    EvoQuantityTheme,
} from '../../../projects/evo-ui-kit/src/lib/components/evo-quantity';
import {FormControl, ReactiveFormsModule, Validators} from '@angular/forms';

const EVO_QUANTITY_THEMES_LIST: EvoQuantityTheme[] = ['default', 'borderless'];
const EVO_QUANTITY_SIZES_LIST: EvoQuantitySize[] = ['normal', 'small'];

const CONTROLS: FormControl[][] = EVO_QUANTITY_THEMES_LIST.map(() =>
    EVO_QUANTITY_SIZES_LIST.map(() => new FormControl(9)),
);

export default {
    title: 'Components/EvoQuantity',

    decorators: [
        moduleMetadata({
            imports: [EvoQuantityModule, ReactiveFormsModule],
        }),
    ],
};

export const Basic = () => ({
    styleUrls: ['../../assets/scss/story-global.scss'],
    template: ` 
            <style>
                .table-cell {
                    padding: 16px;
                    text-align: left;
                }
                .table-cell:nth-child(even) {
                    background: none;
                }
                .table-cell__content {
                    display:flex;
                    flex-direction: row;
                    gap: 16px;
                    flex-wrap: wrap;
                }
                .table_no-zebra td,
                .table_no-zebra th,
                .table_no-zebra tr {
                    background: none;
                }
            </style>
    
            <div class="section">
                <h4 class="section__title">Размеры и темы</h4>
                <p class="evo-text-caption evo-text-caption_c1">Параметры <code>size</code> и <code>theme</code>, соответственно.</p>

                <table class="table table_no-zebra">
                    <tr class="table__row table__row_head">
                        <th class="table-cell table-cell_head">Тема / Размер</th>
                        <th *ngFor="let size of EVO_QUANTITY_SIZES_LIST" class="table-cell table-cell_head">{{ size }}</th>
                    </tr>
                    <ng-container *ngFor="let theme of EVO_QUANTITY_THEMES_LIST; let themeIndex = index">
                        <tr class="table__row">
                            <th class="table-cell table-cell_head">{{ theme }}</th>
                            <td class="table-cell" *ngFor="let size of EVO_QUANTITY_SIZES_LIST; let sizeIndex = index">
                                <div class="table-cell__content">
                                    <evo-quantity 
                                        [formControl]="controls[themeIndex][sizeIndex]"
                                        [min]="1" 
                                        [max]="999"
                                        [theme]="theme" 
                                        [size]="size"
                                    ></evo-quantity>
                                </div>
                            </td>
                        </tr>
                    </ng-container>
                </table>
            </div>
            `,
    props: {
        controls: CONTROLS,
        EVO_QUANTITY_SIZES_LIST: EVO_QUANTITY_SIZES_LIST,
        EVO_QUANTITY_THEMES_LIST: EVO_QUANTITY_THEMES_LIST,
    },
});

Basic.storyName = 'basic';

export const WithInputAllowed = () => ({
    styleUrls: ['../../assets/scss/story-global.scss'],
    template: `
            <div class="section">
                <h4 class="section__title">С ручным редактированием</h4>
                <p class="evo-text-caption evo-text-caption_c1">Параметр <code>isInputAllowed</code></p>
                 <evo-quantity 
                        [formControl]="control"
                        [min]="1" 
                        [max]="10"    
                        [isInputAllowed]="true"         
                        style="display: block; width: 102px; margin-top: 32px"    
                 ></evo-quantity>
            </div>
       `,
    props: {
        control: new FormControl('1'),
    },
});

WithInputAllowed.storyName = 'with input allowed';

export const WithDeletable = () => ({
    styleUrls: ['../../assets/scss/story-global.scss'],
    template: `
            <div class="section">
                <h4 class="section__title">С удалением</h4>
                <p class="evo-text-caption evo-text-caption_c1">
                    Параметр
                    <code>isDeletable</code>
                </p>
                <evo-quantity
                    style="display: block; width: 102px; margin-top: 32px"
                    [formControl]="control"
                    [min]="1"
                    [max]="10"
                    [isDeletable]="true"
                ></evo-quantity>
        </div>
        `,
    props: {
        control: new FormControl('1'),
    },
});

WithDeletable.storyName = 'with deletable';

export const WithPrice = () => ({
    styleUrls: ['../../assets/scss/story-global.scss'],
    template: `
            <div class="section">
                <h4 class="section__title">С ценой</h4>
                <p class="evo-text-caption evo-text-caption_c1">Параметр <code>pricePerOne</code></p>
                <evo-quantity 
                        [formControl]="control"
                        [min]="1" 
                        [max]="300"   
                        [pricePerOne]="100"
                        style="display: block; width: 102px; margin-top: 32px"         
                ></evo-quantity>
            </div>
       `,
    props: {
        control: new FormControl('1'),
    },
});

WithPrice.storyName = 'with price';
