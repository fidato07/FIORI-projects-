sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"com/zmmr/update_driver/utility/Common",
	"sap/base/Log",
	"sap/ui/core/Fragment",
	"sap/m/MessageBox"
], function(Controller, Common, Log, Fragment, MessageBox) {
	"use strict";

	return Controller.extend("com.zmmr.update_driver.controller.Action", {
		onInit: function() {
			var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
			this.getOwnerComponent().getRouter().getRoute("action").attachPatternMatched(this.onRouteMatchedHome, this);
			this.getOwnerComponent().getRouter().getRoute("actionDetail").attachPatternMatched(this.onRouteMatchedHomeDetail, this);
		},
		onRouteMatchedHome: function() {

			this.clearData();

		},
		onRouteMatchedHomeDetail: function(oEvent) {
			var reqNO = oEvent.getParameter("arguments").ReqNo;
			this.clearDataDetail(reqNO);

		},
		clearDataDetail: function(reqNO) {
			var oModel = this.getView().getModel("mMainModel");
			// var oData = oModel.getProperty("/FinalPage");

			var oData = {
				initData: {
					ImageVisible: false,
					DeletButton: false,
					reqNO: reqNO

				},
				input: {
					Remark: ""
				},
				Table: {
					RequestDetail: []
				},
				DD: {
					Driver: []
				},
				Key: {
InvType:"Invoiceout"
				},
				ValueState: {
					Remark: "None"
				},
				Visible: {

				},
				Enable: {

				}
			};

			this.getView().getModel("mMainModel").setData(oData);
			this.onReqDetails();

		},
		clearData: function() {
			var oModel = this.getView().getModel("mMainModel");
			// var oData = oModel.getProperty("/FinalPage");

			var oData = {
				initData: {
					ImageVisible: false,
					DeletButton: false

				},
				input: {
					"DriverID": "",
					"lastDriverID": "",
					"BillDocList": "",
					"ChBillDocList": "",
					"ChNewDriverID": "",
					"ChOldDriverID": "",
					"MultipleBilDoc": false
				},
				Table: {
					Requests: []
				},
				DD: {
					Driver: []
				},
				Key: {
InvType:"Invoiceout"
				},
				ValueState: {

				},
				Visible: {

				},
				Enable: {

				}
			};

			this.getView().getModel("mMainModel").setData(oData);
			this.onGetReq();

		},

		onGetReq: function(oEvent) {
			var that = this;
			var oModel = this.getView().getModel("mMainModel");

			oModel.setProperty("/Table/Requests", []);

			var url = "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetReqNumber?$format=json";
			Common.getAjax(url, true).then(function(success) {
				oModel = that.getView().getModel("mMainModel");
				var res = success.d.results;
				oModel.setProperty("/Table/Requests", res);

			}).catch(function(error) {
				Log.error(error);

			});

		},
		onReqDetails: function(oEvent) {
			var that = this;
			var oModel = this.getView().getModel("mMainModel");
			oModel.setProperty("/Table/RequestDetail", []);
			var reqNo = oModel.getProperty("/initData/reqNO");

			var url = "/sap/opu/odata/sap/ZDM_ODATA_SRV/GetReqNumberDetails?ReqNo=%27" + reqNo + "%27&$format=json";
			Common.getAjax(url, true).then(function(success) {
				oModel = that.getView().getModel("mMainModel");
				var res = success.d.results;
				oModel.setProperty("/Table/RequestDetail", res);

			}).catch(function(error) {
				Log.error(error);

			});

		},
		onListItemPress: function(oEvent) {
			var reqNo = oEvent.getSource().getProperty("title");
			var oRouter = this.getOwnerComponent().getRouter();
			oRouter.navTo("actionDetail", {
				ReqNo: reqNo
			});
		},
		onAccept: function() {
			var that = this;
			MessageBox.warning(" Are you sure want to Approve? ", {
				actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
				emphasizedAction: MessageBox.Action.OK,
				onClose: function(sAction) {
					if (sAction === 'OK') {
						that.onAction("AP");

					}

				}
			});

		},
		onReject: function() {
			var that = this;
			MessageBox.warning(" Are you sure want to Reject? ", {
				actions: [ MessageBox.Action.CANCEL,MessageBox.Action.OK],
				emphasizedAction: MessageBox.Action.OK,
				onClose: function(sAction) {
					if (sAction === 'OK') {
						that.onAction("RE");

					}

				}
			});
		},
		onAction: function(status) {
			var that = this;
			var oModel = this.getView().getModel("mMainModel");
			var reqNo = oModel.getProperty("/initData/reqNO");
			var remark = oModel.getProperty("/input/Remark");
			var url = "/sap/opu/odata/sap/ZDM_ODATA_SRV/DriverActionFiori?ReqNo=%27" + reqNo + "%27&Action='" + status + "'&Remark='" + remark +
				"'&$format=json";
			Common.getAjax(url, true).then(function(success) {
				oModel = that.getView().getModel("mMainModel");
				var res = success.d;
				MessageBox.success(res.Message);
				window.history.go(-1);

			}).catch(function(error) {
				Log.error(error);
				window.history.go(-1);

			});
		}
	});
});