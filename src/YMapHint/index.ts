import type TReact from 'react';
import type {DomDetach} from '@yandex/ymaps3-types/imperative/DomContext';
import type {YMapFeature, YMapMarker, YMapHotspot} from '@yandex/ymaps3-types/imperative';
import type {CustomReactify} from '@yandex/ymaps3-types/reactify/reactify';

import './index.css';

type YMapHintProps = {
    hint: (object: YMapFeature | YMapMarker | YMapHotspot | undefined) => unknown;
};

const YMapHintContext = new ymaps3.YMapContext('YMapHint');

/**
 * Display hint on map elements.
 *
 * @example
 * ```javascript
 * const {YMapHint, YMapHintContext} = await ymaps3.import('@ymaps3/ymaps3-hint@0.0.1');
 * map.addChild(defaultFeatures = new YMapDefaultFeaturesLayer());
 * map.addChild(hint = YMapHint({
 *    layers: [defaultFeatures.layer],
 *    hint: object => object?.properties?.hint
 * }));
 *
 * const {YMapDefaultMarker} = await ymaps3.import('@yandex/ymaps3-markers@0.0.1');
 * map.addChild(new YMapDefaultMarker({coordinates: [37, 55], properties: {hint: 'Hello world!'}}));
 *
 * hint.addChild(new class MyHint extends ymaps3.YMapEntity {
 *    _onAttach() {
 *         this._element = document.createElement('div');
 *         this._element.className = 'my-hint';
 *
 *         this._detachDom = ymaps3.useDomContext(this, this._element);
 *         this._watchContext(YMapHintContext, () => {
 *              this._element.textContent = this._consumeContext(YMapHintContext)?.hint;
 *         }, {immediate: true});
 *    }
 *
 *    _onDetach() {
 *        this._detachDom();
 *    }
 * });
 * ```
 */
class YMapHint extends ymaps3.YMapGroupEntity<YMapHintProps> {
    static [ymaps3.overrideKeyReactify]: CustomReactify<YMapHint, TReact.FC<TReact.PropsWithChildren<YMapHintProps>>> =
        (YMapHint, {reactify, React}) => {
            const Component = reactify.entity(YMapHint);
            const {YMapReactContainer: YMapReactContainerR} = reactify.module(ymaps3);

            return ({children, ...props}) =>
                React.createElement(
                    Component,
                    props,
                    // @ts-ignore
                    React.createElement(YMapReactContainerR, {context: YMapHintContext}, children)
                );
        };

    private _destroyDomContext!: Function;
    private _detachDom!: DomDetach;
    private _element!: HTMLElement | null;
    private _hintElement!: HTMLElement;

    constructor(props: YMapHintProps) {
        super(props, {container: true});

        this._addDirectChild(
            new ymaps3.YMapListener({
                layer: 'any',
                onMouseMove: (_type, {screenCoordinates}) => {
                    if (this._hintElement.classList.contains('ymaps3x0--ymaphint__hint_is-visible')) {
                        this._positionHintElement(screenCoordinates);
                    }
                },
                onMouseEnter: (object, {screenCoordinates}) => {
                    const hint = this._props.hint(object?.entity);

                    if (hint) {
                        this._positionHintElement(screenCoordinates);
                        this._toggleHint(true);
                        this._provideContext(YMapHintContext, {hint});
                    } else {
                        this._toggleHint(false);
                        this._provideContext(YMapHintContext, null);
                    }
                },
                onMouseLeave: () => {
                    this._provideContext(YMapHintContext, null);
                    this._toggleHint(false);
                },
                onUpdate: () => {
                    this._provideContext(YMapHintContext, null);
                    this._toggleHint(false);
                }
            })
        );
    }

    protected _positionHintElement(screenCoordinates: [number, number]): void {
        const {left, top} = this.root!.container.getBoundingClientRect();
        const x = (screenCoordinates[0] - left).toFixed(0);
        const y = (screenCoordinates[1] - top).toFixed(0);
        this._hintElement.style.transform = `translate(${x}px, ${y}px)`;
    }

    protected _toggleHint(add: boolean) {
        this._hintElement.classList.toggle('ymaps3x0--ymaphint__hint_is-visible', add);
    }

    protected _onAttach(): void {
        this._element = document.createElement('YMaps');
        this._element.className = 'ymaps3x0--ymaphint__container';
        this._hintElement = this._element.appendChild(document.createElement('YMaps'));
        this._hintElement.className = 'ymaps3x0--ymaphint__hint';

        this._detachDom = ymaps3.useDomContext(this, this._element, this._hintElement);
        this._provideContext(YMapHintContext, null);
    }

    protected _onDetach(): void {
        this._destroyDomContext();
        this._detachDom();
        this._element = null;
    }
}

export {YMapHint, YMapHintContext};
