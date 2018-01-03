/**
 * jQuery Entity Link Handling
 *
 * Requires:
 *   jQuery and jQuery UI
 *   jquery.json-metadata.js
 *   jquery.error-handler.js
 *   http-utils.js
 *   SAMLEntity.js
 *   entity-dom.js
 */
(function ($) {
	"use strict";

	$.fn.handleClickedEntityLinks = function (dialogOptions) {

		// combine dialog options
		var options = $.extend({
			'autoOpen': false,
			'resizable': true,
			'modal': true
		}, dialogOptions);

		// set up hidden entity dialog
		var entityDialogID = "entity-dialog";
		var entityDialog = $('<div/>')
			.css({
				'display': 'hidden',
				'font-size': '80%'
			})
			.attr({
				'id': entityDialogID
			}).appendTo('body').dialog(options);

		// open a dialog containing the retrieved entity metadata
		var insertEntityMetadataIntoDialog = function (entityLink, entityDialog) {
			// sanity check
			if ($('#entity-page-content').length === 0) {
				$.displayErrorMsg("Entity DOM is not loaded");
				return;
			}

			// handle a successful ajax call for entity metadata
			var handleDone = function (metadata) {
				// get the 'technical' cookie
				var technicalCookie = $.cookie('technical');
				var hideTechnicalInfo = (technicalCookie === 'true') ? false : true;
				$.insertEntityMetadata(metadata, hideTechnicalInfo);

				// compute the width of the browser client window
				var clientWidth = document.body.clientWidth;

				// compute the width and margin of the dialog
				var p = 0.8;
				var minWidth = 800, maxWidth = 900;
				var width = Math.max(minWidth, Math.min(p * clientWidth, maxWidth));
				var margin = Math.max((1 - p) * width, clientWidth - width);

				// compute the top left hand corner of the dialog
				var x = Math.round(margin / 2);
				var y = 25 + 85;  // don't obscure the banner

				// set some options on-the-fly and open the dialog
				entityDialog.dialog("option", "width", Math.round(width));
				entityDialog.dialog("option", "position", [x, y]);
				entityDialog.dialog("open");
			};

			// handle a failed ajax call for entity metadata
			var handleFail = function () {
				$.displayErrorMsg("Unable to retrieve entity metadata");
			};

			// get entity metadata
			var entityID = utils.getParameterByName(entityLink, 'entityID');
			$.getJSONMetadata(entityID, handleDone, handleFail);
		};

		// load the entity DOM
		$('#' + entityDialogID).load(
			'./entity.html #entity-page-content',
			function (responseText, statusText, xhr) {
				if (statusText !== "success") {
					// TODO: Better error message
					$.displayErrorMsg("Unable to load entity document");
					return;
				}
			}
		);

		// handle clicked entity links
		return this.delegate('a.entity_link', 'click', function () {
			// insert the metadata and open the dialog
			var clickedLink = this;
			insertEntityMetadataIntoDialog(clickedLink, entityDialog);

			// prevent the browser from following the link
			return false;
		});

	};

}(jQuery));
