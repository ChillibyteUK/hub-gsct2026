/**
 * Add/remove/reorder rows and per-row image selection for `repeater`-type
 * settings fields (see hub_gsct2026_render_repeater_field() in
 * inc/options.php). Generic — works for any repeater's sub-fields without
 * knowing their names, since row markup (including the empty-row
 * <template>) is fully rendered server-side; this only wires interactions.
 *
 * Row reordering is a plain DOM move — submitted field order follows DOM
 * order, and PHP preserves array insertion order regardless of the actual
 * (non-sequential) row index values, so nothing needs renumbering server-
 * side. The visible 1/2/3 row-number badge is purely cosmetic though, and
 * does need renumbering here after every add/remove/move.
 *
 * @package hub-gsct2026
 */
( function ( $ ) {
	'use strict';

	function renumberRows( $rowsWrap ) {
		$rowsWrap.find( '.hub-settings-repeater__row' ).each( function ( i ) {
			$( this ).find( '.hub-settings-repeater__number' ).text( i + 1 );
		} );
	}

	function bindImagePicker( $row ) {
		$row.find( '.hub-settings-repeater__select-image' ).on( 'click', function ( event ) {
			event.preventDefault();

			var $button = $( this );
			var $wrap = $button.closest( '.hub-settings-repeater__image, .hub-settings-repeater__file' );

			var frame = wp.media( {
				title: $button.data( 'select-label' ),
				button: { text: $button.data( 'button-text' ) || 'Use this image' },
				multiple: false,
			} );

			frame.on( 'select', function () {
				var attachment = frame.state().get( 'selection' ).first().toJSON();
				var src = attachment.sizes && attachment.sizes.thumbnail
					? attachment.sizes.thumbnail.url
					: attachment.url;

				$wrap.find( '.hub-settings-repeater__image-input' ).val( attachment.id );
				$wrap.find( 'img' ).attr( 'src', src ).show();
				$wrap.find( '.hub-settings-repeater__file-name' ).text( attachment.filename || attachment.title || '' );
				$wrap.find( '.hub-settings-repeater__clear-image' ).show();
			} );

			frame.open();
		} );

		$row.find( '.hub-settings-repeater__clear-image' ).on( 'click', function ( event ) {
			event.preventDefault();

			var $button = $( this );
			var $wrap = $button.closest( '.hub-settings-repeater__image, .hub-settings-repeater__file' );

			$wrap.find( '.hub-settings-repeater__image-input' ).val( '' );
			$wrap.find( 'img' ).attr( 'src', '' ).hide();
			$wrap.find( '.hub-settings-repeater__file-name' ).text( 'No file selected.' );
			$button.hide();
		} );
	}

	// Show/hide fields that depend on a sibling select in the same row
	// (data-show-if-field / data-show-if-value on a wrapper).
	function applyConditions( $row ) {
		$row.find( '[data-show-if-field]' ).each( function () {
			var $wrap = $( this );
			var $source = $row.find( 'select[name$="[' + $wrap.data( 'show-if-field' ) + ']"]' );

			$wrap.toggle( String( $source.val() ) === String( $wrap.data( 'show-if-value' ) ) );
		} );
	}

	function bindRowActions( $row, $rowsWrap ) {
		$row.find( '.hub-settings-repeater__select' ).on( 'change', function () {
			applyConditions( $row );
		} );
		applyConditions( $row );

		$row.find( '.hub-settings-repeater__remove-row' ).on( 'click', function ( event ) {
			event.preventDefault();
			$row.remove();
			renumberRows( $rowsWrap );
		} );

		$row.find( '.hub-settings-repeater__move-up' ).on( 'click', function ( event ) {
			event.preventDefault();
			var $prev = $row.prev( '.hub-settings-repeater__row' );
			if ( $prev.length ) {
				$row.insertBefore( $prev );
				renumberRows( $rowsWrap );
			}
		} );

		$row.find( '.hub-settings-repeater__move-down' ).on( 'click', function ( event ) {
			event.preventDefault();
			var $next = $row.next( '.hub-settings-repeater__row' );
			if ( $next.length ) {
				$row.insertAfter( $next );
				renumberRows( $rowsWrap );
			}
		} );

		bindImagePicker( $row );
	}

	$( function () {
		$( '.hub-settings-repeater' ).each( function () {
			var $field = $( this );
			var $rowsWrap = $field.find( '.hub-settings-repeater__rows' );
			var templateHtml = $field.find( 'template' )[ 0 ].innerHTML;
			var rowCounter = 0;

			$rowsWrap.find( '.hub-settings-repeater__row' ).each( function () {
				bindRowActions( $( this ), $rowsWrap );
			} );

			$field.find( '.hub-settings-repeater__add-row' ).on( 'click', function ( event ) {
				event.preventDefault();
				rowCounter += 1;
				var index = 'new_' + Date.now() + '_' + rowCounter;
				var $row = $( templateHtml.split( '__INDEX__' ).join( index ) );
				$rowsWrap.append( $row );
				bindRowActions( $row, $rowsWrap );
				renumberRows( $rowsWrap );
			} );
		} );
	} );
} )( jQuery );
