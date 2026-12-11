import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { useBlockProps, MediaUpload, MediaUploadCheck, RichText, URLInput } from '@wordpress/block-editor';
import { TextControl, RadioControl, SelectControl, ToggleControl, TextareaControl, Button } from '@wordpress/components';
import RepeaterField from '../../_shared/RepeaterField';
import EditorBlockShell from '../../_shared/EditorBlockShell';

const listFields = [
	{ name: 'title', label: __( 'Title', 'hub-gsct2026' ), type: 'text' },
	{ name: 'value', label: __( 'Value', 'hub-gsct2026' ), type: 'text' },
];

const listEmptyRow = { title: '', value: '' };

export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		eyebrow,
		title,
		content,
		ctaText,
		ctaUrl,
		ctaStyle,
		order,
		mobileOrder,
		mediaType,
		imageId,
		imageUrl,
		imageAlt,
		videoUrl,
		videoThumbnailId,
		videoThumbnailUrl,
		videoThumbnailAlt,
		aspectRatio,
		fullBleed,
		quote,
		attribution,
		listItems,
		titleColour,
		titleWeight,
		padding,
		formShortcode,
		formTitle,
	} = attributes;
	const [ htmlMode, setHtmlMode ] = useState( false );
	const blockProps = useBlockProps( { className: 'container hub-editor-block' } );
	const isImage = 'image' === mediaType;
	const isQuote = 'quote' === mediaType;
	const isList = 'list' === mediaType;
	const isForm = 'form' === mediaType;

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } classPrefix="hub" textDomain="hub-gsct2026" title="HUB Content Block">
			<TextControl
				label={ __( 'Eyebrow', 'hub-gsct2026' ) }
				value={ eyebrow }
				onChange={ ( value ) => setAttributes( { eyebrow: value } ) }
			/>
			<div style={ { display: 'flex', flexWrap: 'wrap', gap: '12px' } }>
				<div style={ { flex: '60 1 0%' } }>
					<TextControl
						label={ __( 'Title', 'hub-gsct2026' ) }
						value={ title }
						onChange={ ( value ) => setAttributes( { title: value } ) }
					/>
				</div>
				<div style={ { flex: '20 1 0%' } }>
					<RadioControl
						className="hub-radio-horizontal"
						label={ __( 'Title Colour', 'hub-gsct2026' ) }
						selected={ titleColour }
						options={ [
							{ label: __( 'Red', 'hub-gsct2026' ), value: 'Red' },
							{ label: __( 'Black', 'hub-gsct2026' ), value: 'Black' },
						] }
						onChange={ ( value ) => setAttributes( { titleColour: value } ) }
						help={ __( 'Ignored when the section background sets its own title colour.', 'hub-gsct2026' ) }
					/>
				</div>
				<div style={ { flex: '20 1 0%' } }>
					<RadioControl
						className="hub-radio-horizontal"
						label={ __( 'Title Weight', 'hub-gsct2026' ) }
						selected={ titleWeight }
						options={ [
							{ label: __( 'Medium', 'hub-gsct2026' ), value: 'medium' },
							{ label: __( 'Bold', 'hub-gsct2026' ), value: 'bold' },
						] }
						onChange={ ( value ) => setAttributes( { titleWeight: value } ) }
					/>
				</div>
			</div>
			<div className="hub-editor-field">
				<label className="hub-editor-field__label">{ __( 'Content', 'hub-gsct2026' ) }</label>
				{ htmlMode ? (
					<TextareaControl
						className="hub-editor-field__control"
						aria-label={ __( 'Content (HTML)', 'hub-gsct2026' ) }
						rows={ 10 }
						value={ content }
						onChange={ ( value ) => setAttributes( { content: value } ) }
						help={ __( 'Raw HTML, e.g. <img src="…" alt="…">. Saved exactly as typed (scripts etc. are stripped on the front end).', 'hub-gsct2026' ) }
					/>
				) : (
					<RichText
						tagName="div"
						className="hub-editor-field__control"
						aria-label={ __( 'Content', 'hub-gsct2026' ) }
						placeholder={ __( 'Content', 'hub-gsct2026' ) }
						value={ content }
						onChange={ ( value ) => setAttributes( { content: value } ) }
					/>
				) }
				<Button variant="link" onClick={ () => setHtmlMode( ! htmlMode ) }>
					{ htmlMode ? __( 'Switch to visual editor', 'hub-gsct2026' ) : __( 'Edit as HTML', 'hub-gsct2026' ) }
				</Button>
			</div>
		<div style={ { display: 'flex', flexWrap: 'wrap', gap: '12px' } }>
			<div style={ { flex: '40 1 0%' } }>
				<TextControl
					label={ __( 'CTA text', 'hub-gsct2026' ) }
					value={ ctaText }
					onChange={ ( value ) => setAttributes( { ctaText: value } ) }
				/>
			</div>
			<div style={ { flex: '40 1 0%' } }>
				<div className="hub-editor-field">
					<label className="hub-editor-field__label">{ __( 'CTA URL', 'hub-gsct2026' ) }</label>
					<URLInput
						value={ ctaUrl || '' }
						onChange={ ( value ) => setAttributes( { ctaUrl: value } ) }
					/>
				</div>
			</div>
			<div style={ { flex: '20 1 0%' } }>
				<RadioControl
					className="hub-radio-horizontal"
					label={ __( 'CTA style', 'hub-gsct2026' ) }
					selected={ ctaStyle || 'button' }
					options={ [
						{ label: __( 'Button', 'hub-gsct2026' ), value: 'button' },
						{ label: __( 'Link', 'hub-gsct2026' ), value: 'link' },
					] }
					onChange={ ( value ) => setAttributes( { ctaStyle: value } ) }
				/>
			</div>
		</div>
		<div style={ { display: 'flex', flexWrap: 'wrap', gap: '12px' } }>
			<div style={ { flex: '50 1 0%' } }>
				<RadioControl
					className="hub-radio-horizontal"
					label={ __( 'Column order', 'hub-gsct2026' ) }
					selected={ order }
					options={ [
						{ label: __( 'Text | Media', 'hub-gsct2026' ), value: 'text-media' },
						{ label: __( 'Media | Text', 'hub-gsct2026' ), value: 'media-text' },
					] }
					onChange={ ( value ) => setAttributes( { order: value } ) }
				/>
			</div>
			<div style={ { flex: '50 1 0%' } }>
				<RadioControl
					className="hub-radio-horizontal"
					label={ __( 'Mobile order', 'hub-gsct2026' ) }
					selected={ mobileOrder || order }
					options={ [
						{ label: __( 'Text first', 'hub-gsct2026' ), value: 'text-media' },
						{ label: __( 'Media first', 'hub-gsct2026' ), value: 'media-text' },
					] }
					onChange={ ( value ) => setAttributes( { mobileOrder: value } ) }
					help={ __( 'Stacking order on small screens. Follows column order until changed.', 'hub-gsct2026' ) }
				/>
			</div>
		</div>
			<RadioControl
				className="hub-radio-horizontal"
				label={ __( 'Padding', 'hub-gsct2026' ) }
				selected={ padding || 'loose' }
				options={ [
					{ label: __( 'None', 'hub-gsct2026' ), value: 'none' },
					{ label: __( 'Tight', 'hub-gsct2026' ), value: 'tight' },
					{ label: __( 'Loose', 'hub-gsct2026' ), value: 'loose' },
				] }
				onChange={ ( value ) => setAttributes( { padding: value } ) }
				help={ __( 'Top and bottom padding. Overridden by any class set under Advanced → Additional CSS class(es).', 'hub-gsct2026' ) }
			/>
			<RadioControl
				className="hub-radio-horizontal"
				label={ __( 'Media type', 'hub-gsct2026' ) }
				selected={ mediaType }
				options={ [
					{ label: __( 'Image', 'hub-gsct2026' ), value: 'image' },
					{ label: __( 'Video', 'hub-gsct2026' ), value: 'video' },
					{ label: __( 'Quote', 'hub-gsct2026' ), value: 'quote' },
					{ label: __( 'List', 'hub-gsct2026' ), value: 'list' },
					{ label: __( 'Form', 'hub-gsct2026' ), value: 'form' },
				] }
				onChange={ ( value ) => setAttributes( { mediaType: value } ) }
			/>
			{ isImage && (
				<div className="hub-editor-field">
					<label className="hub-editor-field__label">{ __( 'Image', 'hub-gsct2026' ) }</label>
					<MediaUploadCheck>
						<MediaUpload
							onSelect={ ( media ) =>
								setAttributes( {
									imageId: media.id,
									imageUrl: media.url,
									imageAlt: media.alt || '',
								} )
							}
							allowedTypes={ [ 'image' ] }
							value={ imageId }
							render={ ( { open } ) => (
								<div className="hub-editor-field__control">
									{ imageUrl && (
										<img
											src={ imageUrl }
											alt={ imageAlt }
											style={ { maxWidth: '200px', display: 'block', marginBottom: '8px' } }
										/>
									) }
									<Button variant="secondary" onClick={ open }>
										{ imageUrl ? __( 'Replace image', 'hub-gsct2026' ) : __( 'Select image', 'hub-gsct2026' ) }
									</Button>
									{ imageUrl && (
										<Button
											variant="tertiary"
											isDestructive
											onClick={ () => setAttributes( { imageId: 0, imageUrl: '', imageAlt: '' } ) }
										>
											{ __( 'Remove', 'hub-gsct2026' ) }
										</Button>
									) }
								</div>
							) }
						/>
					</MediaUploadCheck>
				</div>
			) }
			{ isImage && (
				<SelectControl
					label={ __( 'Image aspect ratio', 'hub-gsct2026' ) }
					value={ aspectRatio }
					options={ [
						{ label: '16/9', value: '16/9' },
						{ label: '1/1', value: '1/1' },
						{ label: '4/3', value: '4/3' },
						{ label: '2/3', value: '2/3' },
					] }
					onChange={ ( value ) => setAttributes( { aspectRatio: value } ) }
				/>
			) }
			{ isImage && (
				<ToggleControl
					label={ __( 'Full-bleed image', 'hub-gsct2026' ) }
					checked={ !! fullBleed }
					onChange={ ( value ) => setAttributes( { fullBleed: value } ) }
					help={ __( 'Extends the image to the viewport edge on its side.', 'hub-gsct2026' ) }
				/>
			) }
			{ ! isImage && ! isQuote && ! isList && ! isForm && (
				<>
				<TextControl
					type="url"
					label={ __( 'Vimeo URL', 'hub-gsct2026' ) }
					value={ videoUrl }
					onChange={ ( value ) => setAttributes( { videoUrl: value } ) }
					help={ __( 'e.g. https://vimeo.com/123456789', 'hub-gsct2026' ) }
				/>
					<div className="hub-editor-field">
						<label className="hub-editor-field__label">{ __( 'Video thumbnail', 'hub-gsct2026' ) }</label>
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ ( media ) =>
									setAttributes( {
										videoThumbnailId: media.id,
										videoThumbnailUrl: media.url,
										videoThumbnailAlt: media.alt || '',
									} )
								}
								allowedTypes={ [ 'image' ] }
								value={ videoThumbnailId }
								render={ ( { open } ) => (
									<div className="hub-editor-field__control">
										{ videoThumbnailUrl && (
											<img
												src={ videoThumbnailUrl }
												alt={ videoThumbnailAlt }
												style={ { maxWidth: '200px', display: 'block', marginBottom: '8px' } }
											/>
										) }
										<Button variant="secondary" onClick={ open }>
											{ videoThumbnailUrl ? __( 'Replace thumbnail', 'hub-gsct2026' ) : __( 'Select thumbnail', 'hub-gsct2026' ) }
										</Button>
										{ videoThumbnailUrl && (
											<Button
												variant="tertiary"
												isDestructive
												onClick={ () => setAttributes( { videoThumbnailId: 0, videoThumbnailUrl: '', videoThumbnailAlt: '' } ) }
											>
												{ __( 'Remove', 'hub-gsct2026' ) }
											</Button>
										) }
									</div>
								) }
							/>
						</MediaUploadCheck>
					</div>
				</>
			) }
			{ isList && (
				<RepeaterField
					label={ __( 'List items', 'hub-gsct2026' ) }
					value={ listItems }
					onChange={ ( value ) => setAttributes( { listItems: value } ) }
					fields={ listFields }
					emptyRow={ listEmptyRow }
				/>
			) }
			{ isForm && (
				<>
					<TextControl
						label={ __( 'Form title', 'hub-gsct2026' ) }
						value={ formTitle }
						onChange={ ( value ) => setAttributes( { formTitle: value } ) }
					/>
					<TextControl
						label={ __( 'Form shortcode', 'hub-gsct2026' ) }
						value={ formShortcode }
						onChange={ ( value ) => setAttributes( { formShortcode: value } ) }
						help={ __( 'e.g. [gravityform id="1"]', 'hub-gsct2026' ) }
					/>
				</>
			) }
			{ isQuote && (
				<>
					<TextareaControl
						label={ __( 'Quote', 'hub-gsct2026' ) }
						value={ quote }
						onChange={ ( value ) => setAttributes( { quote: value } ) }
					/>
					<TextControl
						label={ __( 'Attribution', 'hub-gsct2026' ) }
						value={ attribution }
						onChange={ ( value ) => setAttributes( { attribution: value } ) }
					/>
				</>
			) }
		</EditorBlockShell>
	);
}
